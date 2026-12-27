import { ApiProperty } from "@nestjs/swagger";
import { loan_direction, loan_status } from "@prisma/client";
import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from "class-validator";

export class CreateLoanDto {
  @IsString()
  @IsNotEmpty()
  name: string = "";

  @IsEnum(loan_direction)
  @IsNotEmpty()
  direction: loan_direction = "lent";

  @IsNumber()
  @IsNotEmpty()
  @Min(0.01)
  principal: number = 1;

  @IsNumber()
  @IsOptional()
  @Min(0)
  interestRate?: number = 0;

  @IsDateString()
  @IsNotEmpty()
  startDate: string = "";

  @IsDateString()
  @IsOptional()
  dueDate?: string;

  @IsEnum(loan_status)
  @IsOptional()
  status?: loan_status = loan_status.active;
}

export class EditLoanDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsEnum(loan_direction)
  @IsOptional()
  direction?: loan_direction;

  @IsNumber()
  @IsOptional()
  @Min(0.01)
  principal?: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  interestRate?: number;

  @IsDateString()
  @IsOptional()
  startDate?: string;

  @IsDateString()
  @IsOptional()
  dueDate?: string;

  @IsEnum(loan_status)
  @IsOptional()
  status?: loan_status;
}

export class AddPaymentDto {
  @IsNumber()
  @IsNotEmpty()
  @Min(0.01)
  amount: number = 1;

  @IsDateString()
  @IsOptional()
  paidAt?: string;

  @IsString()
  @IsOptional()
  note?: string;
}

export class EditPaymentDto {
  @IsNumber()
  @IsOptional()
  @Min(0.01)
  amount?: number;

  @IsDateString()
  @IsOptional()
  paidAt?: string;

  @IsString()
  @IsOptional()
  note?: string;
}

export class LoanPaymentResponseDto {
  @ApiProperty({ format: "uuid" })
  id: string = "";

  @ApiProperty({ format: "uuid" })
  loan_id: string = "";

  @ApiProperty({ example: "50.00" })
  amount: string = "0.00";

  @ApiProperty({ format: "date-time" })
  paid_at: string = "";

  @ApiProperty({ nullable: true, type: String })
  note: string | null = null;
}

export class LoanResponseDto {
  @ApiProperty({ format: "uuid" })
  id: string = "";

  @ApiProperty({ format: "uuid" })
  user_id: string = "";

  @ApiProperty()
  name: string = "";

  @ApiProperty({ enum: loan_direction })
  direction: loan_direction = loan_direction.lent;

  @ApiProperty({ example: "1000.00" })
  principal: string = "0.00";

  @ApiProperty({ example: "0" })
  interest_rate: string = "0";

  @ApiProperty({ format: "date-time" })
  start_date: string = "";

  @ApiProperty({ nullable: true, type: String, format: "date-time" })
  due_date: string | null = null;

  @ApiProperty({ enum: loan_status })
  status: loan_status = loan_status.active;

  @ApiProperty({ type: [LoanPaymentResponseDto], required: false })
  loan_payments?: LoanPaymentResponseDto[];
}

export class DeleteLoanResponseDto {
  @ApiProperty({ example: true })
  deleted: boolean = true;

  @ApiProperty({ format: "uuid" })
  id: string = "";
}
