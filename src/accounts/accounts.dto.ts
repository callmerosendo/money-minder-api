import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from "class-validator";
import { account_type } from "@prisma/client";
import { createPaginatedResponseDto, PaginationDto } from "@/common/dto/pagination.dto";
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

export class CreateAccountDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string = "";

  @IsEnum(account_type)
  @IsOptional()
  type?: account_type = "bank";

  @Transform(toStringValue)
  @IsMoney({ allowZero: true }, { message: "openingBalance must be a decimal string" })
  @IsOptional()
  openingBalance?: string = "0";

  @IsDateString()
  @IsOptional()
  openingBalanceDate?: string;
}

export class UpdateAccountDto {
  @IsString()
  @IsOptional()
  @MaxLength(100)
  name?: string;

  @Transform(toStringValue)
  @IsMoney({ allowZero: true }, { message: "openingBalance must be a decimal string" })
  @IsOptional()
  openingBalance?: string;

  @IsDateString()
  @IsOptional()
  openingBalanceDate?: string;

  @Transform(toBoolean)
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

export class GetAccountsDto {
  @Transform(toBoolean)
  @IsBoolean()
  @IsOptional()
  includeArchived?: boolean = false;

  @IsDateString()
  @IsOptional()
  asOf?: string;
}

export class GetBalanceDto {
  @IsDateString()
  @IsOptional()
  asOf?: string;
}

export class GetBalanceRangeDto {
  @IsDateString()
  from: string = "";

  @IsDateString()
  to: string = "";
}

export class GetAccountHistoryDto extends PaginationDto {
  @ApiPropertyOptional({ type: String, format: "date-time" })
  @IsDateString()
  @IsOptional()
  from?: string;

  @ApiPropertyOptional({ type: String, format: "date-time" })
  @IsDateString()
  @IsOptional()
  to?: string;
}

export class AccountResponseDto {
  @ApiProperty({ format: "uuid" })
  id: string = "";

  @ApiProperty({ format: "uuid" })
  user_id: string = "";

  @ApiProperty({ example: "Main Checking" })
  name: string = "";

  @ApiProperty({ enum: account_type })
  type: account_type = "bank";

  @ApiProperty({ example: "1250.00" })
  balance: string = "";

  @ApiProperty({ example: "0.00" })
  opening_balance: string = "";

  @ApiProperty({ type: String, format: "date-time", nullable: true })
  opening_balance_date: Date | null = null;

  @ApiProperty({ example: true })
  is_active: boolean = false;

  @ApiProperty({ type: String, format: "date-time" })
  created_at: Date = new Date();
}

export class DailyBalanceResponseDto {
  @ApiProperty({ example: "2026-01-15" })
  date: string = "";

  @ApiProperty({ example: "1250.00" })
  balance: string = "0.00";
}

export class AccountMovementResponseDto {
  @ApiProperty({ format: "uuid" })
  id: string = "";

  @ApiProperty({ format: "uuid" })
  account_id: string = "";

  @ApiProperty({ format: "uuid", nullable: true })
  transaction_id: string | null = null;

  @ApiProperty({ example: "-25.50" })
  amount: string = "";

  @ApiProperty({ example: "1224.50" })
  running_balance: string = "";

  @ApiProperty({ type: String, format: "date-time" })
  occurred_at: Date = new Date();
}

export const PaginatedAccountMovementResponseDto = createPaginatedResponseDto(
  AccountMovementResponseDto,
  "PaginatedAccountMovementResponseDto",
);

export class DeleteAccountResponseDto {
  @ApiProperty({ example: true })
  deleted: boolean = true;

  @ApiProperty({ format: "uuid" })
  id: string = "";
}
