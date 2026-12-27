import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import { IsBoolean, IsDateString, IsIn, IsInt, IsOptional, Max, Min } from "class-validator";

const toBoolean = ({ value }: { value: unknown }) => {
  if (value === undefined || value === null || value === "") return value;
  if (typeof value === "boolean") return value;
  return value === "true" || value === "1";
};

export class MonthlyReportDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  month: number = 1;

  @Type(() => Number)
  @IsInt()
  @Min(1900)
  @Max(2100)
  year: number = 2026;

  @Transform(toBoolean)
  @IsBoolean()
  @IsOptional()
  includeTransferFees?: boolean = false;
}

export class YearlyReportDto {
  @Type(() => Number)
  @IsInt()
  @Min(1900)
  @Max(2100)
  year: number = 2026;

  @Transform(toBoolean)
  @IsBoolean()
  @IsOptional()
  includeTransferFees?: boolean = false;
}

export class RangeReportDto {
  @IsDateString()
  from: string = "";

  @IsDateString()
  to: string = "";

  @Transform(toBoolean)
  @IsBoolean()
  @IsOptional()
  includeTransferFees?: boolean = false;
}

export class ExpenseBreakdownDto extends RangeReportDto {
  @Transform(toBoolean)
  @IsBoolean()
  @IsOptional()
  includeTransferFees?: boolean = false;
}

export class AccountBalancesReportDto {
  @IsDateString()
  @IsOptional()
  asOf?: string;

  @Transform(toBoolean)
  @IsBoolean()
  @IsOptional()
  includeArchived?: boolean = false;
}

export class CashFlowReportDto {
  @Type(() => Number)
  @IsInt()
  @Min(1900)
  @Max(2100)
  year: number = 2026;
}

export class MonthlySummariesReportDto {
  @Type(() => Number)
  @IsInt()
  @Min(1900)
  @Max(2100)
  year: number = 2026;

  @Transform(toBoolean)
  @IsBoolean()
  @IsOptional()
  includeTransferFees?: boolean = false;

  @IsOptional()
  @IsIn(["asc", "desc"])
  sortOrder?: "asc" | "desc" = "asc";
}

export class CashFlowItemResponseDto {
  @ApiProperty({ example: "01" })
  month: string = "01";

  @ApiProperty({ example: "0.00" })
  total_ingresos: string = "0.00";

  @ApiProperty({ example: "0.00" })
  total_egresos: string = "0.00";

  @ApiProperty({ example: "0.00" })
  total_fees: string = "0.00";

  @ApiProperty({ example: "0.00" })
  balance: string = "0.00";
}

export class ReportCountsResponseDto {
  @ApiProperty()
  income: number = 0;

  @ApiProperty()
  expenses: number = 0;

  @ApiProperty()
  adjustments: number = 0;
}

export class ReportSummaryResponseDto {
  @ApiProperty({ format: "date-time" })
  from: string = "";

  @ApiProperty({ format: "date-time" })
  to: string = "";

  @ApiProperty({ example: "0.00" })
  income: string = "0.00";

  @ApiProperty({ example: "0.00" })
  expenses: string = "0.00";

  @ApiProperty({ example: "0.00" })
  transferFees: string = "0.00";

  @ApiProperty({ example: "0.00" })
  expensesIncludingTransferFees: string = "0.00";

  @ApiProperty({ example: "0.00" })
  net: string = "0.00";

  @ApiProperty({ example: "0.00" })
  adjustments: string = "0.00";

  @ApiProperty({ type: ReportCountsResponseDto })
  counts: ReportCountsResponseDto = new ReportCountsResponseDto();
}

export class ExpenseBreakdownItemResponseDto {
  @ApiProperty({ nullable: true, type: String, format: "uuid" })
  categoryId: string | null = null;

  @ApiProperty()
  categoryName: string = "";

  @ApiProperty({ example: "0.00" })
  totalAmount: string = "0.00";

  @ApiProperty()
  count: number = 0;

  @ApiProperty()
  isTransferFee: boolean = false;
}

export class MonthlySeriesItemResponseDto {
  @ApiProperty({ example: "2026-01" })
  month: string = "";

  @ApiProperty({ example: "0.00" })
  income: string = "0.00";

  @ApiProperty({ example: "0.00" })
  expenses: string = "0.00";

  @ApiProperty({ example: "0.00" })
  transferFees: string = "0.00";

  @ApiProperty({ example: "0.00" })
  net: string = "0.00";
}

export class ReportPeriodResponseDto {
  @ApiProperty({ enum: ["monthly", "yearly", "custom"] })
  type: "monthly" | "yearly" | "custom" = "monthly";

  @ApiPropertyOptional()
  year?: number;

  @ApiPropertyOptional()
  month?: number;

  @ApiProperty({ format: "date-time" })
  from: string = "";

  @ApiProperty({ format: "date-time" })
  to: string = "";
}

export class MonthlyReportResponseDto {
  @ApiProperty({ type: ReportPeriodResponseDto })
  period: ReportPeriodResponseDto = new ReportPeriodResponseDto();

  @ApiProperty({ type: ReportSummaryResponseDto })
  summary: ReportSummaryResponseDto = new ReportSummaryResponseDto();

  @ApiProperty({ type: [ExpenseBreakdownItemResponseDto] })
  expensesByCategory: ExpenseBreakdownItemResponseDto[] = [];
}

export class YearlyReportResponseDto {
  @ApiProperty({ type: ReportPeriodResponseDto })
  period: ReportPeriodResponseDto = new ReportPeriodResponseDto();

  @ApiProperty({ type: ReportSummaryResponseDto })
  summary: ReportSummaryResponseDto = new ReportSummaryResponseDto();

  @ApiProperty({ type: [MonthlySeriesItemResponseDto] })
  monthly: MonthlySeriesItemResponseDto[] = [];

  @ApiProperty({ type: [ExpenseBreakdownItemResponseDto] })
  expensesByCategory: ExpenseBreakdownItemResponseDto[] = [];
}

export class RangeReportResponseDto {
  @ApiProperty({ type: ReportPeriodResponseDto })
  period: ReportPeriodResponseDto = new ReportPeriodResponseDto();

  @ApiProperty({ type: ReportSummaryResponseDto })
  summary: ReportSummaryResponseDto = new ReportSummaryResponseDto();

  @ApiProperty({ type: [ExpenseBreakdownItemResponseDto] })
  expensesByCategory: ExpenseBreakdownItemResponseDto[] = [];
}

export class AccountBalanceItemResponseDto {
  @ApiProperty({ format: "uuid" })
  id: string = "";

  @ApiProperty()
  name: string = "";

  @ApiProperty()
  type: string = "";

  @ApiProperty({ example: "0.00" })
  openingBalance: string = "0.00";

  @ApiProperty({ nullable: true, type: String, format: "date-time" })
  openingBalanceDate: string | null = null;

  @ApiProperty({ example: "0.00" })
  movementsTotal: string = "0.00";

  @ApiProperty({ example: "0.00" })
  balance: string = "0.00";

  @ApiProperty({ nullable: true, type: String, example: "0.00" })
  outstandingDebt: string | null = null;

  @ApiProperty()
  isActive: boolean = true;
}

export class AccountBalancesTotalsResponseDto {
  @ApiProperty({ example: "0.00" })
  assets: string = "0.00";

  @ApiProperty({ example: "0.00" })
  creditCardDebt: string = "0.00";

  @ApiProperty({ example: "0.00" })
  netWorth: string = "0.00";
}

export class AccountBalancesReportResponseDto {
  @ApiProperty({ format: "date-time" })
  asOf: string = "";

  @ApiProperty({ type: [AccountBalanceItemResponseDto] })
  accounts: AccountBalanceItemResponseDto[] = [];

  @ApiProperty({ type: AccountBalancesTotalsResponseDto })
  totals: AccountBalancesTotalsResponseDto = new AccountBalancesTotalsResponseDto();
}

export class CreditCardReportItemResponseDto {
  @ApiProperty({ format: "uuid" })
  accountId: string = "";

  @ApiProperty()
  name: string = "";

  @ApiProperty({ nullable: true, type: String })
  last4: string | null = null;

  @ApiProperty({ example: "0.00" })
  creditLimit: string = "0.00";

  @ApiProperty({ example: "0.00" })
  outstandingDebt: string = "0.00";

  @ApiProperty({ example: "0.00" })
  availableCredit: string = "0.00";

  @ApiProperty({ nullable: true, type: Number })
  statementDay: number | null = null;

  @ApiProperty({ nullable: true, type: Number })
  dueDay: number | null = null;

  @ApiProperty({ nullable: true, type: String, format: "uuid" })
  paymentAccountId: string | null = null;
}

export class CreditCardReportTotalsResponseDto {
  @ApiProperty({ example: "0.00" })
  creditLimit: string = "0.00";

  @ApiProperty({ example: "0.00" })
  outstandingDebt: string = "0.00";

  @ApiProperty({ example: "0.00" })
  availableCredit: string = "0.00";
}

export class CreditCardReportResponseDto {
  @ApiProperty({ type: [CreditCardReportItemResponseDto] })
  cards: CreditCardReportItemResponseDto[] = [];

  @ApiProperty({ type: CreditCardReportTotalsResponseDto })
  totals: CreditCardReportTotalsResponseDto = new CreditCardReportTotalsResponseDto();
}
