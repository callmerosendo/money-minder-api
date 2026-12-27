import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  Param,
  ParseBoolPipe,
  Patch,
  Post,
  Query,
  ParseUUIDPipe,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiExtraModels,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  getSchemaPath,
} from "@nestjs/swagger";
import { CurrentUser } from "@/common/decorators/current-user.decorator";
import { TransferResponseDto } from "@/transfers/transfers.dto";
import type { users } from "@prisma/client";
import {
  ArchiveCreditCardResponseDto,
  CreateCreditCardDto,
  CreditCardPaymentDto,
  CreditCardPurchasesRangeItemResponseDto,
  CreditCardResponseDto,
  DeleteCreditCardResponseDto,
  GetCreditCardsDto,
  UpdateCreditCardDto,
} from "./credit-cards.dto";
import { CreditCardsService } from "./credit-cards.service";

@ApiTags("credit-cards")
@ApiBearerAuth()
@Controller("credit-cards")
export class CreditCardsController {
  constructor(private readonly creditCardsService: CreditCardsService) {}

  @Post()
  @ApiOperation({ summary: "Create a credit card account with its metadata" })
  @ApiCreatedResponse({ type: CreditCardResponseDto })
  async create(@CurrentUser() user: users, @Body() dto: CreateCreditCardDto) {
    return this.creditCardsService.create(user.id, dto);
  }

  @Get()
  @ApiOkResponse({ type: [CreditCardResponseDto] })
  async list(@CurrentUser() user: users, @Query() dto: GetCreditCardsDto) {
    return this.creditCardsService.list(user.id, dto);
  }

  @Get("purchases")
  @ApiOperation({ summary: "Current billing cycle purchases for every card" })
  @ApiOkResponse({ type: [CreditCardPurchasesRangeItemResponseDto] })
  async getAllPurchases(@CurrentUser() user: users) {
    return this.creditCardsService.getPurchasesRange(user.id);
  }

  @Get(":accountId")
  @ApiOkResponse({ type: CreditCardResponseDto })
  async getById(@CurrentUser() user: users, @Param("accountId", ParseUUIDPipe) accountId: string) {
    return this.creditCardsService.getById(user.id, accountId);
  }

  @Get(":accountId/summary")
  @ApiOperation({ summary: "Credit limit, outstanding debt and available credit" })
  @ApiOkResponse({ type: CreditCardResponseDto })
  async getSummary(
    @CurrentUser() user: users,
    @Param("accountId", ParseUUIDPipe) accountId: string,
  ) {
    return this.creditCardsService.getById(user.id, accountId);
  }

  @Get(":accountId/purchases")
  @ApiOkResponse({ type: [CreditCardPurchasesRangeItemResponseDto] })
  async getPurchases(
    @CurrentUser() user: users,
    @Param("accountId", ParseUUIDPipe) accountId: string,
  ) {
    return this.creditCardsService.getPurchasesRange(user.id, accountId);
  }

  @Patch(":accountId")
  @ApiOkResponse({ type: CreditCardResponseDto })
  async update(
    @CurrentUser() user: users,
    @Param("accountId", ParseUUIDPipe) accountId: string,
    @Body() dto: UpdateCreditCardDto,
  ) {
    return this.creditCardsService.update(user.id, accountId, dto);
  }

  @Post(":accountId/payments")
  @ApiOperation({ summary: "Pay a credit card from one of the user's asset accounts" })
  @ApiCreatedResponse({ type: TransferResponseDto })
  async pay(
    @CurrentUser() user: users,
    @Param("accountId", ParseUUIDPipe) accountId: string,
    @Body() dto: CreditCardPaymentDto,
  ) {
    return this.creditCardsService.pay(user.id, accountId, dto);
  }

  @Delete(":accountId")
  @ApiOperation({ summary: "Archive a credit card; hard delete only with ?hard=true" })
  @ApiExtraModels(ArchiveCreditCardResponseDto, DeleteCreditCardResponseDto)
  @ApiOkResponse({
    schema: {
      oneOf: [
        { $ref: getSchemaPath(ArchiveCreditCardResponseDto) },
        { $ref: getSchemaPath(DeleteCreditCardResponseDto) },
      ],
    },
  })
  async remove(
    @CurrentUser() user: users,
    @Param("accountId", ParseUUIDPipe) accountId: string,
    @Query("hard", new DefaultValuePipe(false), ParseBoolPipe) hard: boolean,
  ) {
    return this.creditCardsService.remove(user.id, accountId, hard);
  }
}
