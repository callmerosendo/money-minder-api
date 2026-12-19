import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CreateUserDto {
  @IsEmail()
  @IsNotEmpty()
  email: string = "";

  @IsString()
  @IsNotEmpty()
  name: string = "";

  @IsString()
  @IsOptional()
  avatarUrl?: string;
}

export class UpdateUserDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  avatarUrl?: string;
}

export class UserResponseDto {
  @ApiProperty({ format: "uuid" })
  id: string = "";

  @ApiProperty({ example: "Jane Doe" })
  name: string = "";

  @ApiProperty({ format: "email", example: "jane@example.com" })
  email: string = "";

  @ApiProperty({ type: String, nullable: true, example: "https://example.com/avatar.png" })
  avatar_url: string | null = null;

  @ApiProperty({ type: String, format: "date-time" })
  created_at: Date = new Date();
}
