import { BadRequestException, NotFoundException } from "@nestjs/common";
import { CreditCardsService } from "./credit-cards.service";

describe("CreditCardsService", () => {
  let prisma: any;
  let ownership: any;
  let balances: any;
  let transfers: any;
  let service: CreditCardsService;

  const openingDate = new Date("2026-01-01T00:00:00.000Z");

  const detailFor = (overrides: Record<string, unknown> = {}): Record<string, any> => ({
    account_id: "cc1",
    last4: null,
    credit_limit: "5000.00",
    statement_day: 10,
    due_day: 20,
    payment_account_id: null,
    accounts_credit_card_details_account_id_user_idToaccounts: {
      id: "cc1",
      name: "Visa",
      type: "credit_card",
      is_active: true,
      opening_balance: "0",
      opening_balance_date: openingDate,
    },
    accounts_credit_card_details_payment_account_id_user_idToaccounts: null,
    ...overrides,
  });

  beforeEach(() => {
    prisma = {
      $transaction: jest.fn(),
      accounts: {
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        findFirst: jest.fn(),
      },
      credit_card_details: {
        create: jest.fn(),
        findMany: jest.fn(),
        findFirst: jest.fn(),
        update: jest.fn(),
        count: jest.fn().mockResolvedValue(0),
      },
      account_movements: { count: jest.fn().mockResolvedValue(0) },
      transfers: { count: jest.fn().mockResolvedValue(0) },
      transactions: { findMany: jest.fn() },
    };
    prisma.$transaction.mockImplementation(async (arg: any) =>
      typeof arg === "function" ? arg(prisma) : Promise.all(arg),
    );
    ownership = { requireAccount: jest.fn(), requireCreditCardAccount: jest.fn() };
    balances = { getBalance: jest.fn(), getBalances: jest.fn() };
    transfers = { create: jest.fn() };
    service = new CreditCardsService(prisma, ownership, balances, transfers);
  });

  describe("create", () => {
    const validDto = {
      name: "Visa",
      creditLimit: "5000.00",
      statementDay: 10,
      dueDay: 20,
    };

    it("rejects a negative opening debt before writing anything", async () => {
      await expect(
        service.create("u1", { ...validDto, openingBalance: "-1" } as any),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    it("refuses a payment account that is itself a credit card", async () => {
      prisma.accounts.findFirst.mockResolvedValue({
        id: "cc2",
        type: "credit_card",
        is_active: true,
      });

      await expect(
        service.create("u1", { ...validDto, paymentAccountId: "cc2" } as any),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(prisma.accounts.create).not.toHaveBeenCalled();
    });

    it("refuses an archived payment account", async () => {
      prisma.accounts.findFirst.mockResolvedValue({ id: "bank1", type: "bank", is_active: false });

      await expect(
        service.create("u1", { ...validDto, paymentAccountId: "bank1" } as any),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it("refuses a payment account owned by another user", async () => {
      prisma.accounts.findFirst.mockResolvedValue(null);

      await expect(
        service.create("u1", { ...validDto, paymentAccountId: "bank-other" } as any),
      ).rejects.toBeInstanceOf(NotFoundException);
    });

    it("stores the card account plus its metadata and returns the serialized card", async () => {
      prisma.accounts.findFirst.mockResolvedValue({ id: "bank1", type: "bank", is_active: true });
      prisma.accounts.create.mockResolvedValue({ id: "cc1" });
      prisma.credit_card_details.create.mockResolvedValue({});
      const getByIdSpy = jest.spyOn(service, "getById").mockResolvedValue({ id: "cc1" } as any);

      const result = await service.create("u1", {
        ...validDto,
        name: "  Visa  ",
        paymentAccountId: "bank1",
        last4: "4242",
      } as any);

      const accountArg = prisma.accounts.create.mock.calls[0][0];
      expect(accountArg.data).toMatchObject({ user_id: "u1", name: "Visa", type: "credit_card" });
      expect(accountArg.data.opening_balance.toString()).toBe("0");

      const detailArg = prisma.credit_card_details.create.mock.calls[0][0];
      expect(detailArg.data).toMatchObject({
        account_id: "cc1",
        user_id: "u1",
        last4: "4242",
        statement_day: 10,
        due_day: 20,
        payment_account_id: "bank1",
      });
      expect(detailArg.data.credit_limit.toString()).toBe("5000");

      expect(getByIdSpy).toHaveBeenCalledWith("u1", "cc1");
      expect(result).toEqual({ id: "cc1" });
    });
  });

  describe("list", () => {
    const archivedDetail = detailFor({
      account_id: "cc2",
      accounts_credit_card_details_account_id_user_idToaccounts: {
        id: "cc2",
        name: "Old card",
        type: "credit_card",
        is_active: false,
        opening_balance: "0",
        opening_balance_date: openingDate,
      },
    });

    beforeEach(() => {
      prisma.credit_card_details.findMany.mockResolvedValue([detailFor(), archivedDetail]);
      balances.getBalances.mockResolvedValue([
        {
          id: "cc1",
          balance: "1200.50",
          opening_balance: "0",
          opening_balance_date: openingDate,
        },
      ]);
    });

    it("hides archived cards by default and computes debt plus available credit", async () => {
      const cards = await service.list("u1", { includeArchived: false });

      expect(prisma.credit_card_details.findMany).toHaveBeenCalledWith({
        where: { user_id: "u1" },
        include: {
          accounts_credit_card_details_account_id_user_idToaccounts: true,
          accounts_credit_card_details_payment_account_id_user_idToaccounts: true,
        },
      });
      expect(cards).toHaveLength(1);
      expect(cards[0]).toMatchObject({
        id: "cc1",
        name: "Visa",
        type: "credit_card",
        isActive: true,
        creditLimit: "5000.00",
        outstandingDebt: "1200.50",
        availableCredit: "3799.50",
      });
    });

    it("includes archived cards on request", async () => {
      const cards = await service.list("u1", { includeArchived: true });

      expect(cards.map((card) => card.id)).toEqual(["cc1", "cc2"]);
      expect(cards[1]).toMatchObject({ isActive: false, outstandingDebt: "0.00" });
    });
  });

  describe("getById", () => {
    it("throws NotFound for another user's card", async () => {
      prisma.credit_card_details.findFirst.mockResolvedValue(null);

      await expect(service.getById("u1", "cc-other")).rejects.toBeInstanceOf(NotFoundException);
    });

    it("serializes the payment account and opening balance", async () => {
      prisma.credit_card_details.findFirst.mockResolvedValue(
        detailFor({
          payment_account_id: "bank1",
          accounts_credit_card_details_payment_account_id_user_idToaccounts: {
            id: "bank1",
            name: "Checking",
            type: "bank",
          },
        }),
      );
      balances.getBalance.mockResolvedValue({
        balance: "250.00",
        opening_balance: "100.00",
        opening_balance_date: openingDate,
      });

      const card = await service.getById("u1", "cc1");

      expect(card).toMatchObject({
        id: "cc1",
        paymentAccountId: "bank1",
        paymentAccount: { id: "bank1", name: "Checking", type: "bank" },
        openingBalance: "100.00",
        outstandingDebt: "250.00",
        availableCredit: "4750.00",
      });
    });
  });

  describe("update", () => {
    it("throws NotFound when the user has no credit card details for the account", async () => {
      prisma.credit_card_details.findFirst.mockResolvedValue(null);

      await expect(service.update("u1", "cc-other", { name: "X" })).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(prisma.credit_card_details.update).not.toHaveBeenCalled();
    });

    it("refuses another credit card as the payment account", async () => {
      prisma.credit_card_details.findFirst.mockResolvedValue(detailFor());
      prisma.accounts.findFirst.mockResolvedValue({
        id: "cc2",
        type: "credit_card",
        is_active: true,
      });

      await expect(service.update("u1", "cc1", { paymentAccountId: "cc2" })).rejects.toBeInstanceOf(
        BadRequestException,
      );
      expect(prisma.credit_card_details.update).not.toHaveBeenCalled();
      expect(prisma.accounts.update).not.toHaveBeenCalled();
    });

    it("refuses a negative opening debt", async () => {
      prisma.credit_card_details.findFirst.mockResolvedValue(detailFor());

      await expect(service.update("u1", "cc1", { openingBalance: "-5" })).rejects.toBeInstanceOf(
        BadRequestException,
      );
      expect(prisma.accounts.update).not.toHaveBeenCalled();
    });

    it("updates details and account fields together", async () => {
      prisma.credit_card_details.findFirst.mockResolvedValue(detailFor());
      prisma.accounts.findFirst.mockResolvedValue({ id: "bank1", type: "bank", is_active: true });
      prisma.credit_card_details.update.mockResolvedValue({});
      prisma.accounts.update.mockResolvedValue({});
      jest.spyOn(service, "getById").mockResolvedValue({ id: "cc1" } as any);

      await service.update("u1", "cc1", {
        name: " Renamed ",
        creditLimit: "8000",
        paymentAccountId: "bank1",
      });

      expect(prisma.credit_card_details.update).toHaveBeenCalledWith({
        where: { account_id_user_id: { account_id: "cc1", user_id: "u1" } },
        data: { credit_limit: expect.anything(), payment_account_id: "bank1" },
      });
      expect(prisma.accounts.update).toHaveBeenCalledWith({
        where: { id: "cc1" },
        data: { name: "Renamed" },
      });
    });
  });

  describe("remove", () => {
    beforeEach(() => {
      ownership.requireAccount.mockResolvedValue({ id: "cc1", user_id: "u1", type: "credit_card" });
    });

    it("archives by default instead of deleting", async () => {
      await expect(service.remove("u1", "cc1")).resolves.toEqual({ archived: true, id: "cc1" });

      expect(ownership.requireAccount).toHaveBeenCalledWith("u1", "cc1", {
        allowedTypes: ["credit_card"],
      });
      expect(prisma.accounts.update).toHaveBeenCalledWith({
        where: { id: "cc1" },
        data: { is_active: false },
      });
      expect(prisma.accounts.delete).not.toHaveBeenCalled();
    });

    it("refuses a hard delete when the card has ledger history", async () => {
      prisma.account_movements.count.mockResolvedValue(1);

      await expect(service.remove("u1", "cc1", true)).rejects.toBeInstanceOf(BadRequestException);
      expect(prisma.accounts.delete).not.toHaveBeenCalled();
    });

    it("refuses a hard delete when the card is someone's payment account", async () => {
      prisma.credit_card_details.count.mockResolvedValue(1);

      await expect(service.remove("u1", "cc1", true)).rejects.toBeInstanceOf(BadRequestException);
      expect(prisma.accounts.delete).not.toHaveBeenCalled();
    });

    it("hard-deletes a card with no history or dependents", async () => {
      await expect(service.remove("u1", "cc1", true)).resolves.toEqual({
        deleted: true,
        id: "cc1",
      });
      expect(prisma.accounts.delete).toHaveBeenCalledWith({ where: { id: "cc1" } });
    });
  });

  describe("pay", () => {
    it("delegates to a transfer from the payment account with a zero fee by default", async () => {
      jest.spyOn(service, "getById").mockResolvedValue({ id: "cc1" } as any);
      transfers.create.mockResolvedValue({ id: "t1" });

      await expect(
        service.pay("u1", "cc1", { fromAccountId: "bank1", amount: "100.00" } as any),
      ).resolves.toEqual({ id: "t1" });

      expect(transfers.create).toHaveBeenCalledWith("u1", {
        fromAccountId: "bank1",
        toAccountId: "cc1",
        amount: "100.00",
        fee: "0",
        occurredAt: undefined,
        description: "Credit card payment",
      });
    });

    it("passes through an explicit fee and description", async () => {
      jest.spyOn(service, "getById").mockResolvedValue({ id: "cc1" } as any);
      transfers.create.mockResolvedValue({ id: "t1" });

      await service.pay("u1", "cc1", {
        fromAccountId: "bank1",
        amount: "100.00",
        fee: "1.50",
        description: "Bill",
      } as any);

      expect(transfers.create).toHaveBeenCalledWith(
        "u1",
        expect.objectContaining({ fee: "1.50", description: "Bill" }),
      );
    });
  });

  describe("getPurchasesRange", () => {
    it("returns no ranges when the user has no credit cards", async () => {
      prisma.credit_card_details.findMany.mockResolvedValue([]);

      await expect(service.getPurchasesRange("u1")).resolves.toEqual([]);
      expect(prisma.transactions.findMany).not.toHaveBeenCalled();
    });

    it("verifies ownership before writing an account-specific range", async () => {
      jest
        .spyOn(service, "getById")
        .mockRejectedValue(new NotFoundException("Credit card not found"));

      await expect(service.getPurchasesRange("u1", "cc-other")).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(prisma.credit_card_details.findMany).not.toHaveBeenCalled();
    });
  });
});
