import { Transform } from "class-transformer";
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsIn,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  ValidateIf,
} from "class-validator";
import { transaction_type } from "@prisma/client";
import { createPaginatedResponseDto, PaginationDto } from "@/common/dto/pagination.dto";
import { IsMoney } from "@/common/validators/is-money.validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { CategoryResponseDto } from "@/categories/categories.dto";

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
  if (value === undefined || value === null || value === "") {
    return value;
  }

  if (typeof value === "boolean") {
    return value;
  }

  if (value === "true" || value === "1") return true;
  if (value === "false" || value === "0") return false;

  return value;
};

export enum AdjustmentDirectionDto {
  increase = "increase",
  decrease = "decrease",
}

const NON_TRANSFER_TYPES = ["income", "expense", "adjustment"] as const;

export class CreateTransactionDto {
  @IsIn(NON_TRANSFER_TYPES)
  type: (typeof NON_TRANSFER_TYPES)[number] = "expense";

  @Transform(toStringValue)
  @IsMoney({ positive: true })
  amount: string = "";

  @IsUUID()
  accountId: string = "";

  @IsUUID()
  @IsOptional()
  categoryId?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  description?: string;

  @ApiPropertyOptional({
    type: String,
    format: "date-time",
  })
  @IsDateString()
  @IsOptional()
  occurredAt?: string;

  @ApiPropertyOptional({
    enum: AdjustmentDirectionDto,
    description: "Required when type is adjustment.",
  })
  @ValidateIf((dto: CreateTransactionDto) => dto.type === "adjustment")
  @IsEnum(AdjustmentDirectionDto)
  direction?: AdjustmentDirectionDto;
}

export class UpdateTransactionDto {
  @Transform(toStringValue)
  @IsMoney({ positive: true })
  @IsOptional()
  amount?: string;

  @IsUUID()
  @IsOptional()
  accountId?: string;

  /**
   * UUID of the category to attach, or `null` to clear it. Omit to keep the
   * current value.
   */
  @ApiPropertyOptional({
    type: String,
    format: "uuid",
    nullable: true,
    description: "UUID of the category, or null to clear it",
  })
  @IsUUID()
  @IsOptional()
  categoryId?: string | null;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  description?: string;

  @IsDateString()
  @IsOptional()
  occurredAt?: string;

  @IsEnum(AdjustmentDirectionDto)
  @IsOptional()
  direction?: AdjustmentDirectionDto;
}

export class GetTransactionsDto extends PaginationDto {
  @IsOptional()
  @IsDateString()
  from?: string;

  @IsOptional()
  @IsDateString()
  to?: string;

  @IsOptional()
  @IsEnum(transaction_type)
  type?: transaction_type;

  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @IsOptional()
  @IsUUID()
  accountId?: string;

  @IsOptional()
  @IsIn(["asc", "desc"])
  sortOrder?: "asc" | "desc" = "desc";

  @Transform(toBoolean)
  @IsBoolean()
  @IsOptional()
  includeReversed?: boolean = true;
}

export class TransactionResponseDto {
  @ApiProperty({ format: "uuid" })
  id: string = "";

  @ApiProperty({ example: "25.50" })
  amount: string = "";

  @ApiProperty({ enum: NON_TRANSFER_TYPES })
  type: string = "";

  @ApiProperty({ format: "uuid" })
  accountId: string = "";

  @ApiProperty({ type: () => CategoryResponseDto, nullable: true })
  category: CategoryResponseDto | null = null;

  @ApiProperty({ type: String, format: "date-time" })
  occurredAt: string = "";
}

export const PaginatedTransactionResponseDto = createPaginatedResponseDto(
  TransactionResponseDto,
  "PaginatedTransactionResponseDto",
);

export class ReverseTransactionDto {
  @IsDateString()
  @IsOptional()
  occurredAt?: string;
}

export class DeleteTransactionDto {
  @Transform(toBoolean)
  @IsBoolean()
  @IsOptional()
  hard?: boolean = false;
}

export class HardDeleteTransactionResponseDto {
  @ApiProperty({ example: true })
  deleted: boolean = true;

  @ApiProperty({ format: "uuid" })
  transactionId: string = "";
}
