import { ApiProperty } from "@nestjs/swagger";
import { reminder_recurrence, reminder_status } from "@prisma/client";
import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from "class-validator";

export class CreateReminderDto {
  @IsString()
  @IsNotEmpty()
  title: string = "";

  @IsNumber()
  @IsOptional()
  @Min(0)
  amount?: number;

  @IsDateString()
  @IsNotEmpty()
  dueAt: string = "";

  @IsEnum(reminder_recurrence)
  @IsOptional()
  recurrence?: reminder_recurrence = reminder_recurrence.none;

  @IsEnum(reminder_status)
  @IsOptional()
  status?: reminder_status = reminder_status.pending;
}

export class UpdateReminderDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsNumber()
  @IsOptional()
  @Min(0)
  amount?: number;

  @IsDateString()
  @IsOptional()
  dueAt?: string;

  @IsEnum(reminder_recurrence)
  @IsOptional()
  recurrence?: reminder_recurrence;

  @IsEnum(reminder_status)
  @IsOptional()
  status?: reminder_status;
}

export class ReminderResponseDto {
  @ApiProperty({ format: "uuid" })
  id: string = "";

  @ApiProperty({ format: "uuid" })
  user_id: string = "";

  @ApiProperty()
  title: string = "";

  @ApiProperty({ nullable: true, type: String, example: "50.00" })
  amount: string | null = null;

  @ApiProperty({ format: "date-time" })
  due_at: string = "";

  @ApiProperty({ enum: reminder_recurrence })
  recurrence: reminder_recurrence = reminder_recurrence.none;

  @ApiProperty({ enum: reminder_status })
  status: reminder_status = reminder_status.pending;
}

export class DeleteReminderResponseDto {
  @ApiProperty({ example: true })
  deleted: boolean = true;

  @ApiProperty({ format: "uuid" })
  id: string = "";
}
