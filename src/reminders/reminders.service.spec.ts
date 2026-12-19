import { NotFoundException } from "@nestjs/common";
import { RemindersService } from "./reminders.service";

describe("RemindersService", () => {
  let prisma: any;
  let cache: any;
  let service: RemindersService;

  beforeEach(() => {
    prisma = {
      reminders: {
        create: jest.fn(),
        findMany: jest.fn(),
        findFirst: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    };
    cache = { get: jest.fn(), set: jest.fn(), del: jest.fn() };
    service = new RemindersService(prisma, cache);
  });

  describe("newReminder", () => {
    it("applies default recurrence and status, maps dueAt, and clears the cache", async () => {
      const created = { id: "r1" };
      prisma.reminders.create.mockResolvedValue(created);

      await expect(
        service.newReminder("u1", { title: "Rent", dueAt: "2026-03-01T00:00:00.000Z" }),
      ).resolves.toBe(created);

      expect(prisma.reminders.create).toHaveBeenCalledWith({
        data: {
          user_id: "u1",
          title: "Rent",
          amount: null,
          due_at: new Date("2026-03-01T00:00:00.000Z"),
          recurrence: "none",
          status: "pending",
        },
      });
      expect(cache.del).toHaveBeenCalledWith("reminders_u1");
    });

    it("keeps explicit amount, recurrence and status", async () => {
      prisma.reminders.create.mockResolvedValue({ id: "r1" });

      await service.newReminder("u1", {
        title: "Netflix",
        amount: 15.99,
        dueAt: "2026-03-05T00:00:00.000Z",
        recurrence: "monthly",
        status: "done",
      });

      expect(prisma.reminders.create).toHaveBeenCalledWith({
        data: {
          user_id: "u1",
          title: "Netflix",
          amount: 15.99,
          due_at: new Date("2026-03-05T00:00:00.000Z"),
          recurrence: "monthly",
          status: "done",
        },
      });
    });
  });

  describe("getReminders", () => {
    it("returns the cached list without querying the database", async () => {
      const cached = [{ id: "r1" }];
      cache.get.mockResolvedValue(cached);

      await expect(service.getReminders("u1")).resolves.toBe(cached);
      expect(prisma.reminders.findMany).not.toHaveBeenCalled();
    });

    it("queries only this user's reminders ordered by due date and caches them", async () => {
      cache.get.mockResolvedValue(undefined);
      const list = [{ id: "r1" }];
      prisma.reminders.findMany.mockResolvedValue(list);

      await expect(service.getReminders("u1")).resolves.toBe(list);

      expect(prisma.reminders.findMany).toHaveBeenCalledWith({
        where: { user_id: "u1" },
        orderBy: { due_at: "asc" },
      });
      expect(cache.set).toHaveBeenCalledWith("reminders_u1", list, 60_000);
    });
  });

  describe("getReminderById", () => {
    it("throws NotFound when the reminder belongs to someone else", async () => {
      prisma.reminders.findFirst.mockResolvedValue(null);

      await expect(service.getReminderById("u1", "r-other")).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(prisma.reminders.findFirst).toHaveBeenCalledWith({
        where: { id: "r-other", user_id: "u1" },
      });
    });
  });

  describe("updateReminder", () => {
    it("does not update a reminder the user does not own", async () => {
      prisma.reminders.findFirst.mockResolvedValue(null);

      await expect(
        service.updateReminder("u1", "r-other", { status: "done" }),
      ).rejects.toBeInstanceOf(NotFoundException);
      expect(prisma.reminders.update).not.toHaveBeenCalled();
    });

    it("patches only the supplied fields", async () => {
      prisma.reminders.findFirst.mockResolvedValue({ id: "r1", user_id: "u1" });
      prisma.reminders.update.mockResolvedValue({ id: "r1" });

      await service.updateReminder("u1", "r1", { status: "done" });

      expect(prisma.reminders.update).toHaveBeenCalledWith({
        where: { id: "r1" },
        data: { status: "done" },
      });
      expect(cache.del).toHaveBeenCalledWith("reminders_u1");
    });

    it("maps dueAt to a Date and clears an amount set to null", async () => {
      prisma.reminders.findFirst.mockResolvedValue({ id: "r1", user_id: "u1" });
      prisma.reminders.update.mockResolvedValue({ id: "r1" });

      await service.updateReminder("u1", "r1", { amount: null as any, dueAt: "2026-04-01" });

      expect(prisma.reminders.update).toHaveBeenCalledWith({
        where: { id: "r1" },
        data: { amount: null, due_at: new Date("2026-04-01") },
      });
    });
  });

  describe("deleteReminder", () => {
    it("does not delete a reminder the user does not own", async () => {
      prisma.reminders.findFirst.mockResolvedValue(null);

      await expect(service.deleteReminder("u1", "r-other")).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(prisma.reminders.delete).not.toHaveBeenCalled();
    });

    it("deletes the owned reminder and clears the cache", async () => {
      prisma.reminders.findFirst.mockResolvedValue({ id: "r1", user_id: "u1" });

      await expect(service.deleteReminder("u1", "r1")).resolves.toEqual({ deleted: true });

      expect(prisma.reminders.delete).toHaveBeenCalledWith({ where: { id: "r1" } });
      expect(cache.del).toHaveBeenCalledWith("reminders_u1");
    });
  });
});
