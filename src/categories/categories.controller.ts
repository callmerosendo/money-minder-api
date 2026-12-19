import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiProperty,
  ApiTags,
} from "@nestjs/swagger";
import { CurrentUser } from "@/common/decorators/current-user.decorator";
import { users } from "@prisma/client";
import {
  CategoryResponseDto,
  CreateCategoryDto,
  GetCategoriesDto,
  UpdateCategoryDto,
} from "./categories.dto";
import { CategoriesService } from "./categories.service";

class DeleteCategoryResponseDto {
  @ApiProperty({ example: true })
  deleted: boolean = false;
}

@ApiTags("Categories")
@ApiBearerAuth()
@Controller("categories")
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  @ApiOkResponse({ type: [CategoryResponseDto] })
  async getCategories(@CurrentUser() user: users, @Query() dto: GetCategoriesDto) {
    return this.categoriesService.getCategories(user.id, dto.type);
  }

  @Post()
  @ApiCreatedResponse({ type: CategoryResponseDto })
  async createCategory(@CurrentUser() user: users, @Body() dto: CreateCategoryDto) {
    return this.categoriesService.createCategory(user.id, dto);
  }

  @Patch(":id")
  @ApiOkResponse({ type: CategoryResponseDto })
  async updateCategory(
    @CurrentUser() user: users,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateCategoryDto,
  ) {
    return this.categoriesService.updateCategory(user.id, id, dto);
  }

  @Delete(":id")
  @ApiOkResponse({ type: DeleteCategoryResponseDto })
  async deleteCategory(@CurrentUser() user: users, @Param("id", ParseUUIDPipe) id: string) {
    return this.categoriesService.deleteCategory(user.id, id);
  }
}
