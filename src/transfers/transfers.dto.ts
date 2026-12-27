import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import {
  IsBoolean,
  IsDateString,
  IsIn,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from "class-validator";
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

export class CreateTransferDto {
  @IsUUID()
  fromAccountId: string = "";

  @IsUUID()
  toAccountId: string = "";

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

export class UpdateTransferDto {
  @Transform(toStringValue)
  @IsMoney({ positive: true })
  @IsOptional()
  amount?: string;

  @Transform(toStringValue)
  @IsMoney({ allowZero: true })
  @IsOptional()
  fee?: string;

  @IsDateString()
  @IsOptional()
  occurredAt?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  description?: string;
}

export class GetTransfersDto extends PaginationDto {
  @IsDateString()
  @IsOptional()
  from?: string;

  @IsDateString()
  @IsOptional()
  to?: string;

  @IsUUID()
  @IsOptional()
  accountId?: string;

  @IsIn(["asc", "desc"])
  @IsOptional()
  sortOrder?: "asc" | "desc" = "desc";
}

export class ReverseTransferDto {
  @IsDateString()
  @IsOptional()
  occurredAt?: string;
}

export class DeleteTransferDto {
  @Transform(toBoolean)
  @IsBoolean()
  @IsOptional()
  hard?: boolean = false;
}

export class TransferAccountSummaryDto {
  @ApiProperty({ format: "uuid" })
  id: string = "";

  @ApiProperty()
  name: string = "";

  @ApiProperty()
  type: string = "";
}

export class TransferResponseDto {
  @ApiProperty({ format: "uuid" })
  transactionId: string = "";

  @ApiProperty({ format: "uuid" })
  fromAccountId: string = "";

  @ApiProperty({ format: "uuid" })
  toAccountId: string = "";

  @ApiProperty({ example: "100.00" })
  amount: string = "0.00";

  @ApiProperty({ example: "0.00" })
  fee: string = "0.00";

  @ApiProperty({ format: "date-time" })
  occurredAt: string = "";

  @ApiProperty({ nullable: true, type: String })
  description: string | null = null;

  @ApiProperty({ nullable: true, type: TransferAccountSummaryDto })
  fromAccount: TransferAccountSummaryDto | null = null;

  @ApiProperty({ nullable: true, type: TransferAccountSummaryDto })
  toAccount: TransferAccountSummaryDto | null = null;
}

export const PaginatedTransferResponseDto = createPaginatedResponseDto(
  TransferResponseDto,
  "PaginatedTransferResponseDto",
);
