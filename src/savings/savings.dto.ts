import { ApiProperty } from "@nestjs/swagger";
import { IsDateString, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from "class-validator";

export class CreateSavingDto {
  @IsString()
  @IsNotEmpty()
  name: string = "";

  @IsNumber()
  @IsNotEmpty()
  @Min(0.01)
  targetAmount: number = 1;

  @IsNumber()
  @IsOptional()
  @Min(0)
  currentAmount?: number = 0;

  @IsDateString()
  @IsOptional()
  targetDate?: string;
}

export class UpdateSavingDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsNumber()
  @IsOptional()
  @Min(0.01)
  targetAmount?: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  currentAmount?: number;

  @IsDateString()
  @IsOptional()
  targetDate?: string;
}

export class SavingResponseDto {
  @ApiProperty({ format: "uuid" })
  id: string = "";

  @ApiProperty({ format: "uuid" })
  user_id: string = "";

  @ApiProperty()
  name: string = "";

  @ApiProperty({ example: "1000.00" })
  target_amount: string = "0.00";

  @ApiProperty({ example: "0.00" })
  current_amount: string = "0.00";

  @ApiProperty({ nullable: true, type: String, format: "date-time" })
  target_date: string | null = null;
}

export class DeleteSavingResponseDto {
  @ApiProperty({ example: true })
  deleted: boolean = true;

  @ApiProperty({ format: "uuid" })
  id: string = "";
}
