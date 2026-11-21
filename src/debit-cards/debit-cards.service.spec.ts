import { BadRequestException, NotFoundException } from "@nestjs/common";
import { DebitCardsService } from "./debit-cards.service";

describe("DebitCardsService", () => {
  let prisma: any;
  let ownership: any;
  let service: DebitCardsService;

  const createdAt = new Date("2026-02-01T10:00:00.000Z");

  const card = {
    id: "card1",
    name: "Everyday",
    last4: "4242",
    account_id: "acc1",
    created_at: createdAt,
    accounts: { id: "acc1", name: "Checking", type: "bank" },
  };

  beforeEach(() => {
    prisma = {
      $transaction: jest.fn(),
      accounts: { findFirst: jest.fn() },
      debit_cards: {
        findMany: jest.fn(),
        findFirst: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        count: jest.fn(),
      },
    };
    // Mirror both Prisma transaction shapes: interactive callback and batched array.
    prisma.$transaction.mockImplementation(async (arg: any) =>
      typeof arg === "function" ? arg(prisma) : Promise.all(arg),
    );
    ownership = { requireAccount: jest.fn(), requireDebitCard: jest.fn() };
    service = new DebitCardsService(prisma, ownership);
  });

  describe("create", () => {
    it("rejects an account that does not belong to the user", async () => {
      prisma.accounts.findFirst.mockResolvedValue(null);

      await expect(
        service.create("u1", { accountId: "acc-other", name: "Card" }),
      ).rejects.toBeInstanceOf(NotFoundException);
      expect(prisma.debit_cards.create).not.toHaveBeenCalled();
    });

    it("only allows bank accounts", async () => {
      prisma.accounts.findFirst.mockResolvedValue({ id: "acc1", type: "cash", is_active: true });

      await expect(
        service.create("u1", { accountId: "acc1", name: "Card" }),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(prisma.debit_cards.create).not.toHaveBeenCalled();
    });

    it("rejects archived accounts", async () => {
      prisma.accounts.findFirst.mockResolvedValue({ id: "acc1", type: "bank", is_active: false });

      await expect(
        service.create("u1", { accountId: "acc1", name: "Card" }),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it("trims the name, defaults last4 and serializes the linked account", async () => {
      prisma.accounts.findFirst.mockResolvedValue({ id: "acc1", type: "bank", is_active: true });
      prisma.debit_cards.create.mockResolvedValue({ ...card, last4: null });

      const result = await service.create("u1", { accountId: "acc1", name: "  Everyday  " });

      expect(prisma.debit_cards.create).toHaveBeenCalledWith({
        data: { account_id: "acc1", name: "Everyday", last4: null },
        include: { accounts: { select: { id: true, name: true, type: true } } },
      });
      expect(result).toEqual({
        id: "card1",
        name: "Everyday",
        last4: null,
        createdAt,
        account: { id: "acc1", name: "Checking", type: "bank" },
        accountId: "acc1",
      });
    });
  });

  describe("list", () => {
    it("scopes cards to the user's accounts and paginates", async () => {
      prisma.debit_cards.findMany.mockResolvedValue([card]);
      prisma.debit_cards.count.mockResolvedValue(21);

      const result = await service.list("u1", { page: 2, pageSize: 10 });

      expect(prisma.debit_cards.findMany).toHaveBeenCalledWith({
        where: { accounts: { user_id: "u1" } },
        include: { accounts: { select: { id: true, name: true, type: true } } },
        orderBy: { created_at: "desc" },
        skip: 10,
        take: 10,
      });
      expect(result).toEqual({
        items: [
          {
            id: "card1",
            name: "Everyday",
            last4: "4242",
            createdAt,
            account: { id: "acc1", name: "Checking", type: "bank" },
            accountId: "acc1",
          },
        ],
        total: 21,
        page: 2,
        pageSize: 10,
        totalPages: 3,
      });
    });

    it("reports one page when there are no cards", async () => {
      prisma.debit_cards.findMany.mockResolvedValue([]);
      prisma.debit_cards.count.mockResolvedValue(0);

      const result = await service.list("u1", { page: 1, pageSize: 15 });

      expect(result.totalPages).toBe(1);
    });

    it("checks ownership before filtering by account", async () => {
      ownership.requireAccount.mockRejectedValue(new NotFoundException("Account not found"));
      prisma.debit_cards.findMany.mockResolvedValue([]);
      prisma.debit_cards.count.mockResolvedValue(0);

      await expect(
        service.list("u1", { page: 1, pageSize: 15, accountId: "acc-other" }),
      ).rejects.toBeInstanceOf(NotFoundException);
      expect(prisma.debit_cards.findMany).not.toHaveBeenCalled();
    });
  });

  describe("getById", () => {
    it("goes through the ownership lookup", async () => {
      ownership.requireDebitCard.mockResolvedValue(card);

      await expect(service.getById("u1", "card1")).resolves.toMatchObject({ id: "card1" });
      expect(ownership.requireDebitCard).toHaveBeenCalledWith("u1", "card1");
    });
  });

  describe("update", () => {
    it("does not update a card the user does not own", async () => {
      prisma.debit_cards.findFirst.mockResolvedValue(null);

      await expect(service.update("u1", "card-other", { name: "X" })).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(prisma.debit_cards.update).not.toHaveBeenCalled();
    });

    it("refuses to relink a card to a non-bank account", async () => {
      prisma.debit_cards.findFirst.mockResolvedValue({ id: "card1", account_id: "acc1" });
      prisma.accounts.findFirst.mockResolvedValue({ id: "acc2", type: "savings", is_active: true });

      await expect(service.update("u1", "card1", { accountId: "acc2" })).rejects.toBeInstanceOf(
        BadRequestException,
      );
      expect(prisma.debit_cards.update).not.toHaveBeenCalled();
    });

    it("refuses to relink a card to an archived account", async () => {
      prisma.debit_cards.findFirst.mockResolvedValue({ id: "card1", account_id: "acc1" });
      prisma.accounts.findFirst.mockResolvedValue({ id: "acc2", type: "bank", is_active: false });

      await expect(service.update("u1", "card1", { accountId: "acc2" })).rejects.toBeInstanceOf(
        BadRequestException,
      );
    });

    it("patches the name and keeps the current account when no new one is given", async () => {
      prisma.debit_cards.findFirst.mockResolvedValue({ id: "card1", account_id: "acc1" });
      prisma.debit_cards.update.mockResolvedValue(card);

      await service.update("u1", "card1", { name: " Renamed " });

      expect(prisma.debit_cards.update).toHaveBeenCalledWith({
        where: { id: "card1" },
        data: { account_id: "acc1", name: "Renamed" },
        include: { accounts: { select: { id: true, name: true, type: true } } },
      });
    });
  });

  describe("remove", () => {
    it("checks ownership before deleting", async () => {
      ownership.requireDebitCard.mockRejectedValue(new NotFoundException("Debit card not found"));

      await expect(service.remove("u1", "card-other")).rejects.toBeInstanceOf(NotFoundException);
      expect(prisma.debit_cards.delete).not.toHaveBeenCalled();
    });

    it("deletes an owned card", async () => {
      ownership.requireDebitCard.mockResolvedValue(card);

      await expect(service.remove("u1", "card1")).resolves.toEqual({ deleted: true, id: "card1" });
      expect(prisma.debit_cards.delete).toHaveBeenCalledWith({ where: { id: "card1" } });
    });
  });
});
