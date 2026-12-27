import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  ParseUUIDPipe,
} from "@nestjs/common";
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "@/common/decorators/current-user.decorator";
import type { users } from "@prisma/client";
import {
  CreateDebitCardDto,
  DebitCardResponseDto,
  DeleteDebitCardResponseDto,
  GetDebitCardsDto,
  PaginatedDebitCardResponseDto,
  UpdateDebitCardDto,
} from "./debit-cards.dto";
import { DebitCardsService } from "./debit-cards.service";

@ApiTags("debit-cards")
@ApiBearerAuth()
@Controller("debit-cards")
export class DebitCardsController {
  constructor(private readonly debitCardsService: DebitCardsService) {}

  @Post()
  @ApiCreatedResponse({ type: DebitCardResponseDto })
  async create(@CurrentUser() user: users, @Body() dto: CreateDebitCardDto) {
    return this.debitCardsService.create(user.id, dto);
  }

  @Get()
  @ApiOkResponse({ type: PaginatedDebitCardResponseDto })
  async list(@CurrentUser() user: users, @Query() dto: GetDebitCardsDto) {
    return this.debitCardsService.list(user.id, dto);
  }

  @Get(":id")
  @ApiOkResponse({ type: DebitCardResponseDto })
  async getById(@CurrentUser() user: users, @Param("id", ParseUUIDPipe) id: string) {
    return this.debitCardsService.getById(user.id, id);
  }

  @Patch(":id")
  @ApiOkResponse({ type: DebitCardResponseDto })
  async update(
    @CurrentUser() user: users,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateDebitCardDto,
  ) {
    return this.debitCardsService.update(user.id, id, dto);
  }

  @Delete(":id")
  @ApiOkResponse({ type: DeleteDebitCardResponseDto })
  async remove(@CurrentUser() user: users, @Param("id", ParseUUIDPipe) id: string) {
    return this.debitCardsService.remove(user.id, id);
  }
}
