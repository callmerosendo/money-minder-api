import { ApiProperty } from "@nestjs/swagger";
import { category_type } from "@prisma/client";
import { IsEnum, IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CreateCategoryDto {
  @IsString()
  @IsNotEmpty()
  name: string = "";

  @IsEnum(category_type)
  @IsNotEmpty()
  type: category_type = "expense";
}

export class UpdateCategoryDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsEnum(category_type)
  @IsOptional()
  type?: category_type;
}

export class GetCategoriesDto {
  @IsEnum(category_type)
  @IsOptional()
  type?: category_type;
}

export class CategoryResponseDto {
  @ApiProperty({ format: "uuid" })
  id: string = "";

  @ApiProperty({ type: String, format: "uuid", nullable: true })
  user_id: string | null = null;

  @ApiProperty({ example: "Groceries" })
  name: string = "";

  @ApiProperty({ enum: category_type })
  type: category_type = "expense";
}
