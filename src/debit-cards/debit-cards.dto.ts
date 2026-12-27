import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsOptional, IsString, IsUUID, Matches, MaxLength } from "class-validator";
import { createPaginatedResponseDto, PaginationDto } from "@/common/dto/pagination.dto";

export class CreateDebitCardDto {
  @IsUUID()
  accountId: string = "";

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string = "";

  @IsString()
  @IsOptional()
  @Matches(/^\d{4}$/, { message: "last4 must be exactly 4 digits" })
  last4?: string;
}

export class UpdateDebitCardDto {
  @IsUUID()
  @IsOptional()
  accountId?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  name?: string;

  @IsString()
  @IsOptional()
  @Matches(/^\d{4}$/, { message: "last4 must be exactly 4 digits" })
  last4?: string;
}

export class GetDebitCardsDto extends PaginationDto {
  @IsUUID()
  @IsOptional()
  accountId?: string;
}

export class DebitCardAccountSummaryDto {
  @ApiProperty({ format: "uuid" })
  id: string = "";

  @ApiProperty()
  name: string = "";

  @ApiProperty()
  type: string = "bank";
}

export class DebitCardResponseDto {
  @ApiProperty({ format: "uuid" })
  id: string = "";

  @ApiProperty()
  name: string = "";

  @ApiProperty({ nullable: true, type: String })
  last4: string | null = null;

  @ApiProperty({ format: "date-time" })
  createdAt: string = "";

  @ApiProperty({ nullable: true, type: DebitCardAccountSummaryDto })
  account: DebitCardAccountSummaryDto | null = null;

  @ApiProperty({ format: "uuid" })
  accountId: string = "";
}

export const PaginatedDebitCardResponseDto = createPaginatedResponseDto(
  DebitCardResponseDto,
  "PaginatedDebitCardResponseDto",
);

export class DeleteDebitCardResponseDto {
  @ApiProperty({ example: true })
  deleted: boolean = true;

  @ApiProperty({ format: "uuid" })
  id: string = "";
}
