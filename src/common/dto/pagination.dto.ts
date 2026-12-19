import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsInt, IsOptional, Max, Min } from "class-validator";

export class PaginationDto {
  @ApiPropertyOptional({ default: 1, minimum: 1, example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @ApiPropertyOptional({ default: 15, minimum: 1, maximum: 100, example: 15 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize: number = 15;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export function createPaginatedResponseDto<T>(ItemDto: new () => T, name: string) {
  class PaginatedResponseDto implements PaginatedResult<T> {
    @ApiProperty({ type: [ItemDto] })
    items: T[] = [];

    @ApiProperty({ example: 42 })
    total: number = 1;

    @ApiProperty({ example: 1 })
    page: number = 1;

    @ApiProperty({ example: 15 })
    pageSize: number = 1;

    @ApiProperty({ example: 3 })
    totalPages: number = 1;
  }
  Object.defineProperty(PaginatedResponseDto, "name", { value: name });
  return PaginatedResponseDto;
}
