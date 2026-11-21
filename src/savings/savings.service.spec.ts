import { BadRequestException, NotFoundException } from "@nestjs/common";
import { SavingsService } from "./savings.service";

describe("SavingsService", () => {
  let prisma: any;
  let cache: any;
  let service: SavingsService;

  beforeEach(() => {
    prisma = {
      savings: {
        create: jest.fn(),
        findMany: jest.fn(),
        findFirst: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    };
    cache = { get: jest.fn(), set: jest.fn(), del: jest.fn() };
    service = new SavingsService(prisma, cache);
  });

  describe("newSaving", () => {
    it("rejects a goal whose current amount already exceeds its target", async () => {
      await expect(
        service.newSaving("u1", { name: "Trip", targetAmount: 500, currentAmount: 501 }),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(prisma.savings.create).not.toHaveBeenCalled();
    });

    it("defaults the current amount to zero and leaves an absent target date null", async () => {
      prisma.savings.create.mockResolvedValue({ id: "s1" });

      await service.newSaving("u1", { name: "Trip", targetAmount: 500 });

      expect(prisma.savings.create).toHaveBeenCalledWith({
        data: {
          user_id: "u1",
          name: "Trip",
          target_amount: 500,
          current_amount: 0,
          target_date: null,
        },
      });
      expect(cache.del).toHaveBeenCalledWith("savings_u1");
    });

    it("allows a fully funded goal and maps the target date", async () => {
      prisma.savings.create.mockResolvedValue({ id: "s1" });

      await service.newSaving("u1", {
        name: "Trip",
        targetAmount: 500,
        currentAmount: 500,
        targetDate: "2026-08-01T00:00:00.000Z",
      });

      expect(prisma.savings.create).toHaveBeenCalledWith({
        data: {
          user_id: "u1",
          name: "Trip",
          target_amount: 500,
          current_amount: 500,
          target_date: new Date("2026-08-01T00:00:00.000Z"),
        },
      });
    });
  });

  describe("getSavings", () => {
    it("serves the cached list without querying the database", async () => {
      const cached = [{ id: "s1" }];
      cache.get.mockResolvedValue(cached);

      await expect(service.getSavings("u1")).resolves.toBe(cached);
      expect(prisma.savings.findMany).not.toHaveBeenCalled();
    });

    it("scopes the query to the user and caches the result", async () => {
      cache.get.mockResolvedValue(undefined);
      const list = [{ id: "s1" }];
      prisma.savings.findMany.mockResolvedValue(list);

      await expect(service.getSavings("u1")).resolves.toBe(list);

      expect(prisma.savings.findMany).toHaveBeenCalledWith({
        where: { user_id: "u1" },
        orderBy: { name: "asc" },
      });
      expect(cache.set).toHaveBeenCalledWith("savings_u1", list, 60_000);
    });
  });

  describe("getSavingById", () => {
    it("throws NotFound for another user's saving", async () => {
      prisma.savings.findFirst.mockResolvedValue(null);

      await expect(service.getSavingById("u1", "s-other")).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(prisma.savings.findFirst).toHaveBeenCalledWith({
        where: { id: "s-other", user_id: "u1" },
      });
    });
  });

  describe("updateSaving", () => {
    beforeEach(() => {
      prisma.savings.findFirst.mockResolvedValue({
        id: "s1",
        user_id: "u1",
        target_amount: "500",
        current_amount: "100",
      });
    });

    it("does not update a saving the user does not own", async () => {
      prisma.savings.findFirst.mockResolvedValue(null);

      await expect(service.updateSaving("u1", "s-other", { name: "X" })).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(prisma.savings.update).not.toHaveBeenCalled();
    });

    it("compares a new current amount against the stored target", async () => {
      await expect(service.updateSaving("u1", "s1", { currentAmount: 600 })).rejects.toBeInstanceOf(
        BadRequestException,
      );
      expect(prisma.savings.update).not.toHaveBeenCalled();
    });

    it("compares a new target against the stored current amount", async () => {
      await expect(
        service.updateSaving("u1", "s1", { targetAmount: 50, currentAmount: 100 }),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(prisma.savings.update).not.toHaveBeenCalled();
    });

    it("patches supplied fields and clears the cache", async () => {
      prisma.savings.update.mockResolvedValue({ id: "s1" });

      await service.updateSaving("u1", "s1", { targetAmount: 2000, currentAmount: 1500 });

      expect(prisma.savings.update).toHaveBeenCalledWith({
        where: { id: "s1" },
        data: { target_amount: 2000, current_amount: 1500 },
      });
      expect(cache.del).toHaveBeenCalledWith("savings_u1");
    });

    it("sets the target date back to null when it is cleared", async () => {
      prisma.savings.update.mockResolvedValue({ id: "s1" });

      await service.updateSaving("u1", "s1", { targetDate: "" });

      expect(prisma.savings.update).toHaveBeenCalledWith({
        where: { id: "s1" },
        data: { target_date: null },
      });
    });
  });

  describe("deleteSaving", () => {
    it("does not delete another user's saving", async () => {
      prisma.savings.findFirst.mockResolvedValue(null);

      await expect(service.deleteSaving("u1", "s-other")).rejects.toBeInstanceOf(NotFoundException);
      expect(prisma.savings.delete).not.toHaveBeenCalled();
    });

    it("deletes the owned saving and clears the cache", async () => {
      prisma.savings.findFirst.mockResolvedValue({ id: "s1", user_id: "u1" });

      await expect(service.deleteSaving("u1", "s1")).resolves.toEqual({ deleted: true });

      expect(prisma.savings.delete).toHaveBeenCalledWith({ where: { id: "s1" } });
      expect(cache.del).toHaveBeenCalledWith("savings_u1");
    });
  });
});
