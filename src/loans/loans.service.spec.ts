import { NotFoundException } from "@nestjs/common";
import { LoansService } from "./loans.service";

describe("LoansService", () => {
  let prisma: any;
  let cache: any;
  let service: LoansService;

  const startDate = new Date("2026-01-05T00:00:00.000Z");
  const dueDate = new Date("2026-12-31T00:00:00.000Z");

  type FakePayment = { id: string; amount: string; paid_at: Date; note: string | null };

  const makePayments = (count: number, amount = "50.00"): FakePayment[] =>
    Array.from({ length: count }, (_, index): FakePayment => ({
      id: `p${index}`,
      amount,
      paid_at: new Date(Date.UTC(2026, 1, index + 1)),
      note: null,
    }));

  beforeEach(() => {
    prisma = {
      loans: {
        create: jest.fn(),
        findMany: jest.fn(),
        findFirst: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
      loan_payments: {
        create: jest.fn(),
        findFirst: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    };
    cache = { get: jest.fn(), set: jest.fn(), del: jest.fn() };
    service = new LoansService(prisma, cache);
  });

  describe("newLoan", () => {
    it("defaults the interest rate and status and leaves an absent due date null", async () => {
      prisma.loans.create.mockResolvedValue({ id: "l1" });

      await service.newLoan("u1", {
        name: "Car loan",
        direction: "borrowed",
        principal: 25000,
        startDate: "2026-01-05",
      });

      expect(prisma.loans.create).toHaveBeenCalledWith({
        data: {
          user_id: "u1",
          name: "Car loan",
          direction: "borrowed",
          principal: 25000,
          interest_rate: 0,
          start_date: new Date("2026-01-05"),
          due_date: null,
          status: "active",
        },
      });
      expect(cache.del).toHaveBeenCalledWith("loans_u1");
    });
  });

  describe("getLoans", () => {
    it("serves the cached projection without querying the database", async () => {
      const cached = [{ id: "l1" }];
      cache.get.mockResolvedValue(cached);

      await expect(service.getLoans("u1")).resolves.toBe(cached);
      expect(prisma.loans.findMany).not.toHaveBeenCalled();
    });

    it("computes paid/remaining totals and keeps only the last five payments", async () => {
      cache.get.mockResolvedValue(undefined);
      prisma.loans.findMany.mockResolvedValue([
        {
          id: "l1",
          name: "Car loan",
          direction: "borrowed",
          principal: "1000.00",
          interest_rate: "5.5",
          start_date: startDate,
          due_date: dueDate,
          status: "active",
          loan_payments: makePayments(6),
        },
      ]);

      const [loan] = (await service.getLoans("u1")) as any[];

      expect(prisma.loans.findMany).toHaveBeenCalledWith({
        where: { user_id: "u1" },
        include: { loan_payments: { orderBy: { paid_at: "desc" } } },
        orderBy: { start_date: "desc" },
      });
      expect(loan).toMatchObject({
        id: "l1",
        principal: 1000,
        interestRate: 5.5,
        startDate: "2026-01-05",
        dueDate: "2026-12-31",
        totalPaid: 300,
        remaining: 700,
      });
      expect(loan.lastFivePayments).toHaveLength(5);
      expect(cache.set).toHaveBeenCalledWith("loans_u1", expect.any(Array), 60_000);
    });

    it("never reports a negative remaining balance when overpaid", async () => {
      cache.get.mockResolvedValue(undefined);
      prisma.loans.findMany.mockResolvedValue([
        {
          id: "l1",
          name: "Small loan",
          direction: "lent",
          principal: "100.00",
          interest_rate: "0",
          start_date: startDate,
          due_date: null,
          status: "paid",
          loan_payments: makePayments(1, "150.00"),
        },
      ]);

      const [loan] = (await service.getLoans("u1")) as any[];

      expect(loan).toMatchObject({ totalPaid: 150, remaining: 0, dueDate: null });
    });
  });

  describe("getLoanById", () => {
    it("throws NotFound for another user's loan", async () => {
      prisma.loans.findFirst.mockResolvedValue(null);

      await expect(service.getLoanById("u1", "l-other")).rejects.toBeInstanceOf(NotFoundException);
    });

    it("returns numeric totals alongside the loan row", async () => {
      prisma.loans.findFirst.mockResolvedValue({
        id: "l1",
        principal: "1000.00",
        interest_rate: "5",
        loan_payments: [{ amount: "200.00" }],
      });

      const loan = await service.getLoanById("u1", "l1");

      expect(loan).toMatchObject({
        principal: 1000,
        interest_rate: 5,
        totalPaid: 200,
        remaining: 800,
      });
    });
  });

  describe("editLoan", () => {
    it("does not update a loan the user does not own", async () => {
      prisma.loans.findFirst.mockResolvedValue(null);

      await expect(service.editLoan("u1", "l-other", { name: "X" })).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(prisma.loans.update).not.toHaveBeenCalled();
    });

    it("patches supplied fields only and clears the cache", async () => {
      prisma.loans.findFirst.mockResolvedValue({ id: "l1", user_id: "u1" });
      prisma.loans.update.mockResolvedValue({ id: "l1" });

      await service.editLoan("u1", "l1", { status: "paid", dueDate: "2027-01-01" });

      expect(prisma.loans.update).toHaveBeenCalledWith({
        where: { id: "l1" },
        data: { due_date: new Date("2027-01-01"), status: "paid" },
      });
      expect(cache.del).toHaveBeenCalledWith("loans_u1");
    });
  });

  describe("deleteLoan", () => {
    it("does not delete another user's loan", async () => {
      prisma.loans.findFirst.mockResolvedValue(null);

      await expect(service.deleteLoan("u1", "l-other")).rejects.toBeInstanceOf(NotFoundException);
      expect(prisma.loans.delete).not.toHaveBeenCalled();
    });

    it("deletes an owned loan and clears the cache", async () => {
      prisma.loans.findFirst.mockResolvedValue({ id: "l1", user_id: "u1" });

      await expect(service.deleteLoan("u1", "l1")).resolves.toEqual({ deleted: true });

      expect(prisma.loans.delete).toHaveBeenCalledWith({ where: { id: "l1" } });
      expect(cache.del).toHaveBeenCalledWith("loans_u1");
    });
  });

  describe("addPayment", () => {
    it("refuses to pay a loan the user does not own", async () => {
      prisma.loans.findFirst.mockResolvedValue(null);

      await expect(service.addPayment("u1", "l-other", { amount: 100 })).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(prisma.loan_payments.create).not.toHaveBeenCalled();
    });

    it("stores the payment with an explicit date and an empty note as null", async () => {
      prisma.loans.findFirst.mockResolvedValue({ id: "l1", user_id: "u1" });
      prisma.loan_payments.create.mockResolvedValue({ id: "p1" });

      await service.addPayment("u1", "l1", {
        amount: 100,
        paidAt: "2026-02-10T00:00:00.000Z",
        note: "",
      });

      expect(prisma.loan_payments.create).toHaveBeenCalledWith({
        data: {
          loan_id: "l1",
          amount: 100,
          paid_at: new Date("2026-02-10T00:00:00.000Z"),
          note: null,
        },
      });
      expect(cache.del).toHaveBeenCalledWith("loans_u1");
    });

    it("defaults the payment date to now", async () => {
      prisma.loans.findFirst.mockResolvedValue({ id: "l1", user_id: "u1" });
      prisma.loan_payments.create.mockResolvedValue({ id: "p1" });

      await service.addPayment("u1", "l1", { amount: 100 });

      const { data } = prisma.loan_payments.create.mock.calls[0][0];
      expect(data.paid_at).toBeInstanceOf(Date);
      expect(data.note).toBeNull();
    });
  });

  describe("editPayment", () => {
    it("does not update a payment that is not on the user's loan", async () => {
      prisma.loans.findFirst.mockResolvedValue({ id: "l1", user_id: "u1" });
      prisma.loan_payments.findFirst.mockResolvedValue(null);

      await expect(
        service.editPayment("u1", "l1", "p-other", { amount: 10 }),
      ).rejects.toBeInstanceOf(NotFoundException);
      expect(prisma.loan_payments.update).not.toHaveBeenCalled();
    });

    it("patches supplied fields and clears the cache", async () => {
      prisma.loans.findFirst.mockResolvedValue({ id: "l1", user_id: "u1" });
      prisma.loan_payments.findFirst.mockResolvedValue({ id: "p1", loan_id: "l1" });
      prisma.loan_payments.update.mockResolvedValue({ id: "p1" });

      await service.editPayment("u1", "l1", "p1", { amount: 75 });

      expect(prisma.loan_payments.update).toHaveBeenCalledWith({
        where: { id: "p1" },
        data: { amount: 75 },
      });
      expect(cache.del).toHaveBeenCalledWith("loans_u1");
    });
  });

  describe("deletePayment", () => {
    it("does not delete a payment that is not on the user's loan", async () => {
      prisma.loans.findFirst.mockResolvedValue({ id: "l1", user_id: "u1" });
      prisma.loan_payments.findFirst.mockResolvedValue(null);

      await expect(service.deletePayment("u1", "l1", "p-other")).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(prisma.loan_payments.delete).not.toHaveBeenCalled();
    });

    it("deletes the payment and clears the cache", async () => {
      prisma.loans.findFirst.mockResolvedValue({ id: "l1", user_id: "u1" });
      prisma.loan_payments.findFirst.mockResolvedValue({ id: "p1", loan_id: "l1" });

      await expect(service.deletePayment("u1", "l1", "p1")).resolves.toEqual({ deleted: true });

      expect(prisma.loan_payments.delete).toHaveBeenCalledWith({ where: { id: "p1" } });
      expect(cache.del).toHaveBeenCalledWith("loans_u1");
    });
  });
});
