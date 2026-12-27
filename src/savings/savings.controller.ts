import { Body, Controller, Delete, Get, Param, Patch, Post, ParseUUIDPipe } from "@nestjs/common";
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "@/common/decorators/current-user.decorator";
import type { users } from "@prisma/client";
import {
  CreateSavingDto,
  DeleteSavingResponseDto,
  SavingResponseDto,
  UpdateSavingDto,
} from "./savings.dto";
import { SavingsService } from "./savings.service";

@ApiTags("savings")
@ApiBearerAuth()
@Controller("savings")
export class SavingsController {
  constructor(private readonly savingsService: SavingsService) {}

  @Post()
  @ApiCreatedResponse({ type: SavingResponseDto })
  async newSaving(@CurrentUser() user: users, @Body() createSavingDto: CreateSavingDto) {
    return this.savingsService.newSaving(user.id, createSavingDto);
  }

  @Get()
  @ApiOkResponse({ type: [SavingResponseDto] })
  async getSavings(@CurrentUser() user: users) {
    return this.savingsService.getSavings(user.id);
  }

  @Get(":id")
  @ApiOkResponse({ type: SavingResponseDto })
  async getSaving(@CurrentUser() user: users, @Param("id", ParseUUIDPipe) id: string) {
    return this.savingsService.getSavingById(user.id, id);
  }

  @Patch(":id")
  @ApiOkResponse({ type: SavingResponseDto })
  async updateSaving(
    @CurrentUser() user: users,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() updateSavingDto: UpdateSavingDto,
  ) {
    return this.savingsService.updateSaving(user.id, id, updateSavingDto);
  }

  @Delete(":id")
  @ApiOkResponse({ type: DeleteSavingResponseDto })
  async deleteSaving(@CurrentUser() user: users, @Param("id", ParseUUIDPipe) id: string) {
    return this.savingsService.deleteSaving(user.id, id);
  }
}
