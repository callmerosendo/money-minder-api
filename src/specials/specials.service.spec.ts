import { SpecialsService } from "./specials.service";

describe("SpecialsService", () => {
  let reports: any;
  let transactions: any;
  let service: SpecialsService;

  beforeEach(() => {
    reports = {
      getCashFlow: jest.fn(),
      getYearlyReport: jest.fn(),
      getMonthlyReport: jest.fn(),
      getIncomeBreakdown: jest.fn(),
      getExpenseBreakdown: jest.fn(),
    };
    transactions = { list: jest.fn() };
    service = new SpecialsService(reports, transactions);
  });

  it("asks the cash-flow report to include transfer fees", async () => {
    reports.getCashFlow.mockResolvedValue({ months: [] });

    await expect(service.getCashFlow("u1", 2026)).resolves.toEqual({ months: [] });
    expect(reports.getCashFlow).toHaveBeenCalledWith("u1", {
      year: 2026,
      includeTransferFees: true,
      sortOrder: "asc",
    });
  });

  it("maps the yearly summary onto the legacy dashboard fields", async () => {
    reports.getYearlyReport.mockResolvedValue({
      summary: {
        income: "100.00",
        expensesIncludingTransferFees: "40.00",
        net: "60.00",
      },
    });

    await expect(service.getFinancialSummaryYearly("u1", 2026)).resolves.toEqual({
      year: 2026,
      totalEntries: "100.00",
      totalExits: "40.00",
      netBalance: "60.00",
    });
    expect(reports.getYearlyReport).toHaveBeenCalledWith("u1", {
      year: 2026,
      includeTransferFees: true,
    });
  });

  it("maps the monthly summary onto the legacy dashboard fields", async () => {
    reports.getMonthlyReport.mockResolvedValue({
      summary: {
        income: "500.00",
        expensesIncludingTransferFees: "125.50",
        net: "374.50",
      },
    });

    await expect(service.getFinancialSummaryMonthly("u1", 3, 2026)).resolves.toEqual({
      month: 3,
      year: 2026,
      totalEntries: "500.00",
      totalExits: "125.50",
      netBalance: "374.50",
    });
    expect(reports.getMonthlyReport).toHaveBeenCalledWith("u1", {
      month: 3,
      year: 2026,
      includeTransferFees: true,
    });
  });

  describe("getCategories", () => {
    it("queries the whole UTC year and trims the breakdown rows", async () => {
      reports.getIncomeBreakdown.mockResolvedValue([
        { categoryId: "c1", categoryName: "Salary", totalAmount: "1000.00", share: 1 },
      ]);
      reports.getExpenseBreakdown.mockResolvedValue([
        { categoryId: "c2", categoryName: "Food", totalAmount: "25.00", share: 1 },
      ]);

      const result = await service.getCategories("u1", 2026);

      const from = new Date(Date.UTC(2026, 0, 1, 0, 0, 0, 0));
      const to = new Date(Date.UTC(2026, 11, 31, 23, 59, 59, 999));
      expect(reports.getIncomeBreakdown).toHaveBeenCalledWith("u1", from, to);
      expect(reports.getExpenseBreakdown).toHaveBeenCalledWith("u1", from, to, true);
      expect(result).toEqual({
        incomes: [{ categoryId: "c1", categoryName: "Salary", totalAmount: "1000.00" }],
        expenses: [{ categoryId: "c2", categoryName: "Food", totalAmount: "25.00" }],
      });
    });
  });

  describe("getRecentTransactions", () => {
    it("keeps only income/expense rows and maps the legacy shape", async () => {
      transactions.list.mockResolvedValue({
        items: [
          {
            id: "t1",
            type: "expense",
            amount: "12.50",
            occurredAt: "2026-03-04T15:00:00.000Z",
            description: "Coffee",
            category: { name: "Food" },
            movements: [{ account: { type: "credit_card", name: "Visa" } }],
          },
          {
            id: "t2",
            type: "income",
            amount: "100.00",
            occurredAt: "2026-03-01T09:00:00.000Z",
            description: "Salary",
            category: null,
            movements: [],
          },
          {
            id: "t3",
            type: "transfer",
            amount: "50.00",
            occurredAt: "2026-03-02T09:00:00.000Z",
            description: "Move to savings",
            category: null,
            movements: [],
          },
        ],
      });

      const result = await service.getRecentTransactions("u1", 2026);

      expect(transactions.list).toHaveBeenCalledWith("u1", {
        page: 1,
        pageSize: 15,
        from: "2026-01-01T00:00:00.000Z",
        to: "2026-12-31T23:59:59.999Z",
        sortOrder: "desc",
        includeReversed: false,
      });
      expect(result).toEqual([
        {
          id: "t1",
          type: "expense",
          amount: "12.50",
          category: "Food",
          date: "2026-03-04",
          description: "Coffee",
          creditCard: "Visa",
        },
        {
          id: "t2",
          type: "income",
          amount: "100.00",
          category: "General",
          date: "2026-03-01",
          description: "Salary",
          creditCard: null,
        },
      ]);
    });
  });
});
