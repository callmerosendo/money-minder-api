import { ApiProperty } from "@nestjs/swagger";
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

export class FinancialSummaryYearlyResponseDto {
  @ApiProperty()
  year: number = 2025;

  @ApiProperty({ example: "0.00" })
  totalEntries: string = "0.00";

  @ApiProperty({ example: "0.00" })
  totalExits: string = "0.00";

  @ApiProperty({ example: "0.00" })
  netBalance: string = "0.00";
}

export class FinancialSummaryMonthlyResponseDto {
  @ApiProperty()
  month: number = 1;

  @ApiProperty()
  year: number = 2025;

  @ApiProperty({ example: "0.00" })
  totalEntries: string = "0.00";

  @ApiProperty({ example: "0.00" })
  totalExits: string = "0.00";

  @ApiProperty({ example: "0.00" })
  netBalance: string = "0.00";
}

export class SpecialCategoryItemResponseDto {
  @ApiProperty({ nullable: true, type: String, format: "uuid" })
  categoryId: string | null = null;

  @ApiProperty()
  categoryName: string = "";

  @ApiProperty({ example: "0.00" })
  totalAmount: string = "0.00";
}

export class YearlyCategoriesResponseDto {
  @ApiProperty({ type: [SpecialCategoryItemResponseDto] })
  incomes: SpecialCategoryItemResponseDto[] = [];

  @ApiProperty({ type: [SpecialCategoryItemResponseDto] })
  expenses: SpecialCategoryItemResponseDto[] = [];
}

export class RecentTransactionResponseDto {
  @ApiProperty({ format: "uuid" })
  id: string = "";

  @ApiProperty({ enum: ["income", "expense"] })
  type: "income" | "expense" = "income";

  @ApiProperty({ example: "0.00" })
  amount: string = "0.00";

  @ApiProperty()
  category: string = "";

  @ApiProperty({ example: "2025-01-01" })
  date: string = "";

  @ApiProperty({ nullable: true, type: String })
  description: string | null = null;

  @ApiProperty({ nullable: true, type: String })
  creditCard: string | null = null;
}
