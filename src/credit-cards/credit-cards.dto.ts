import { ApiProperty } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import {
  IsBoolean,
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from "class-validator";
import { IsMoney } from "@/common/validators/is-money.validator";

const toStringValue = ({ value }: { value: unknown }) => {
  if (value === undefined || value === null) return value;

  if (typeof value === "string") return value;

  if (typeof value === "number" || typeof value === "boolean" || typeof value === "bigint") {
    return String(value);
  }

  if (typeof value === "object") {
    return JSON.stringify(value);
  }
};

const toBoolean = ({ value }: { value: unknown }) => {
  if (value === undefined || value === null || value === "") return value;
  if (typeof value === "boolean") return value;
  return value === "true" || value === "1";
};

export class CreateCreditCardDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string = "";

  @Transform(toStringValue)
  @IsMoney({ positive: true })
  creditLimit: string = "";

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(31)
  statementDay: number = 1;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(31)
  dueDay: number = 1;

  @IsString()
  @IsOptional()
  @Matches(/^\d{4}$/, { message: "last4 must be exactly 4 digits" })
  last4?: string;

  @Transform(toStringValue)
  @IsMoney({ allowZero: true })
  @IsOptional()
  openingBalance?: string = "0";

  @IsDateString()
  @IsOptional()
  openingBalanceDate?: string;

  @IsUUID()
  @IsOptional()
  paymentAccountId?: string;
}

export class UpdateCreditCardDto {
  @IsString()
  @IsOptional()
  @MaxLength(100)
  name?: string;

  @Transform(toStringValue)
  @IsMoney({ positive: true })
  @IsOptional()
  creditLimit?: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(31)
  @IsOptional()
  statementDay?: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(31)
  @IsOptional()
  dueDay?: number;

  @IsString()
  @IsOptional()
  @Matches(/^\d{4}$/, { message: "last4 must be exactly 4 digits" })
  last4?: string;

  @ValidateIf((_dto, value) => value !== undefined && value !== null)
  @IsUUID()
  @IsOptional()
  paymentAccountId?: string | null;

  @Transform(toStringValue)
  @IsMoney({ allowZero: true })
  @IsOptional()
  openingBalance?: string;

  @IsDateString()
  @IsOptional()
  openingBalanceDate?: string;
}

export class GetCreditCardsDto {
  @Transform(toBoolean)
  @IsBoolean()
  @IsOptional()
  includeArchived?: boolean = false;
}

export class CreditCardPaymentDto {
  @IsUUID()
  @IsNotEmpty()
  fromAccountId: string = "";

  @Transform(toStringValue)
  @IsMoney({ positive: true })
  amount: string = "";

  @Transform(toStringValue)
  @IsMoney({ allowZero: true })
  @IsOptional()
  fee?: string = "0";

  @IsDateString()
  @IsOptional()
  occurredAt?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  description?: string;
}

export class ArchiveCreditCardResponseDto {
  @ApiProperty({ example: true })
  archived: boolean = true;

  @ApiProperty({ format: "uuid" })
  id: string = "";
}

export class DeleteCreditCardResponseDto {
  @ApiProperty({ example: true })
  deleted: boolean = true;

  @ApiProperty({ format: "uuid" })
  id: string = "";
}

export class CreditCardPaymentAccountSummaryDto {
  @ApiProperty({ format: "uuid" })
  id: string = "";

  @ApiProperty()
  name: string = "";

  @ApiProperty()
  type: string = "bank";
}

export class CreditCardResponseDto {
  @ApiProperty({ format: "uuid" })
  id: string = "";

  @ApiProperty({ format: "uuid" })
  accountId: string = "";

  @ApiProperty({ nullable: true, type: String })
  name: string | null = null;

  @ApiProperty({ example: "credit_card" })
  type: string = "credit_card";

  @ApiProperty()
  isActive: boolean = true;

  @ApiProperty({ nullable: true, type: String })
  last4: string | null = null;

  @ApiProperty({ example: "0.00" })
  creditLimit: string = "0.00";

  @ApiProperty()
  statementDay: number = 1;

  @ApiProperty()
  dueDay: number = 1;

  @ApiProperty({ nullable: true, type: String, format: "uuid" })
  paymentAccountId: string | null = null;

  @ApiProperty({ nullable: true, type: CreditCardPaymentAccountSummaryDto })
  paymentAccount: CreditCardPaymentAccountSummaryDto | null = null;

  @ApiProperty({ example: "0.00" })
  openingBalance: string = "0.00";

  @ApiProperty({ nullable: true, type: String, format: "date-time" })
  openingBalanceDate: string | null = null;

  @ApiProperty({ example: "0.00" })
  outstandingDebt: string = "0.00";

  @ApiProperty({ example: "0.00" })
  availableCredit: string = "0.00";
}

export class CreditCardPurchasesRangeItemResponseDto {
  @ApiProperty({ format: "uuid" })
  id: string = "";

  @ApiProperty()
  name: string = "";

  @ApiProperty()
  statementDay: number = 1;

  @ApiProperty()
  dueDay: number = 1;

  @ApiProperty({ example: "0.00" })
  creditLimit: string = "0.00";

  @ApiProperty({ example: "2026-01-01" })
  startDate: string = "";

  @ApiProperty({ example: "2026-01-31" })
  endDate: string = "";

  @ApiProperty({ example: "2026-02-15" })
  dueDate: string = "";

  @ApiProperty({ example: "0.00" })
  totalSpent: string = "0.00";

  @ApiProperty({ example: "0.00" })
  outstandingDebt: string = "0.00";

  @ApiProperty({ example: "0.00" })
  availableCredit: string = "0.00";
}
