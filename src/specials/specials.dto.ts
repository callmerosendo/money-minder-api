import { Type } from "class-transformer";
import { IsInt, Max, Min } from "class-validator";

export class FinancialSummaryMonthlyDto {
  @Type(() => Number)
  @IsInt()
  @Min(1900)
  @Max(2100)
  year: number = 2025;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  month: number = 2025;
}

export class FinancialSummaryYearlyDto {
  @Type(() => Number)
  @IsInt()
  @Min(1900)
  @Max(2100)
  year: number = 2025;
}

export class CashFlowDto {
  @Type(() => Number)
  @IsInt()
  @Min(1900)
  @Max(2100)
  year: number = 2025;
}

export class CategoriesDto {
  @Type(() => Number)
  @IsInt()
  @Min(1900)
  @Max(2100)
  year: number = 2025;
}

export class RecentTransactionsDto {
  @Type(() => Number)
  @IsInt()
  @Min(1900)
  @Max(2100)
  year: number = 2025;
}
