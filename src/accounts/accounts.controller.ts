import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  Param,
  ParseBoolPipe,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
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
import type { users } from "@prisma/client";
import {
  AccountResponseDto,
  CreateAccountDto,
  DailyBalanceResponseDto,
  DeleteAccountResponseDto,
  GetAccountHistoryDto,
  GetAccountsDto,
  GetBalanceDto,
  GetBalanceRangeDto,
  PaginatedAccountMovementResponseDto,
  UpdateAccountDto,
} from "./accounts.dto";
import { AccountsService } from "./accounts.service";

@ApiTags("accounts")
@ApiBearerAuth()
@Controller("accounts")
export class AccountsController {
  constructor(private readonly accountsService: AccountsService) {}

  @Get()
  @ApiOperation({ summary: "List accounts with current balances" })
  @ApiOkResponse({ type: [AccountResponseDto] })
  async getAccounts(@CurrentUser() user: users, @Query() dto: GetAccountsDto) {
    return this.accountsService.getAccounts(user.id, dto.includeArchived, dto.asOf);
  }

  @Get("balances")
  @ApiOperation({ summary: "Current balance for every account" })
  @ApiOkResponse({ type: [AccountResponseDto] })
  async getBalances(@CurrentUser() user: users, @Query() dto: GetAccountsDto) {
    return this.accountsService.getAccounts(user.id, dto.includeArchived, dto.asOf);
  }

  @Post()
  @ApiOperation({ summary: "Create a cash, bank or savings account" })
  @ApiCreatedResponse({ type: AccountResponseDto })
  async createAccount(@CurrentUser() user: users, @Body() dto: CreateAccountDto) {
    return this.accountsService.createAccount(user.id, dto);
  }

  @Get(":id")
  @ApiOkResponse({ type: AccountResponseDto })
  async getAccount(
    @CurrentUser() user: users,
    @Param("id", ParseUUIDPipe) id: string,
    @Query() dto: GetBalanceDto,
  ) {
    return this.accountsService.getAccount(user.id, id, dto.asOf);
  }

  @Patch(":id")
  @ApiOkResponse({ type: AccountResponseDto })
  async updateAccount(
    @CurrentUser() user: users,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateAccountDto,
  ) {
    return this.accountsService.updateAccount(user.id, id, dto);
  }

  @Post(":id/archive")
  @ApiOperation({ summary: "Archive an account without deleting its ledger history" })
  @ApiOkResponse({ type: AccountResponseDto })
  async archiveAccount(@CurrentUser() user: users, @Param("id", ParseUUIDPipe) id: string) {
    return this.accountsService.archiveAccount(user.id, id);
  }

  @Delete(":id")
  @ApiOperation({
    summary: "Archive an account by default; hard delete only with ?hard=true",
  })
  @ApiExtraModels(AccountResponseDto, DeleteAccountResponseDto)
  @ApiOkResponse({
    schema: {
      oneOf: [
        { $ref: getSchemaPath(AccountResponseDto) },
        { $ref: getSchemaPath(DeleteAccountResponseDto) },
      ],
    },
  })
  async deleteAccount(
    @CurrentUser() user: users,
    @Param("id", ParseUUIDPipe) id: string,
    @Query("hard", new DefaultValuePipe(false), ParseBoolPipe) hard: boolean,
  ) {
    return this.accountsService.deleteAccount(user.id, id, hard);
  }

  @Get(":id/balance")
  @ApiOperation({ summary: "Account balance at a specific date (defaults to now)" })
  @ApiOkResponse({ type: AccountResponseDto })
  async getBalance(
    @CurrentUser() user: users,
    @Param("id", ParseUUIDPipe) id: string,
    @Query() dto: GetBalanceDto,
  ) {
    return this.accountsService.getAccount(user.id, id, dto.asOf);
  }

  @Get(":id/balances")
  @ApiOperation({ summary: "Daily historical balances over a date range" })
  @ApiOkResponse({ type: [DailyBalanceResponseDto] })
  async getDailyBalances(
    @CurrentUser() user: users,
    @Param("id", ParseUUIDPipe) id: string,
    @Query() dto: GetBalanceRangeDto,
  ) {
    return this.accountsService.getDailyBalances(user.id, id, dto.from, dto.to);
  }

  @Get(":id/transactions")
  @ApiOperation({ summary: "Account transaction history with running balances" })
  @ApiOkResponse({ type: PaginatedAccountMovementResponseDto })
  async getHistory(
    @CurrentUser() user: users,
    @Param("id", ParseUUIDPipe) id: string,
    @Query() dto: GetAccountHistoryDto,
  ) {
    return this.accountsService.getHistory(user.id, id, dto);
  }
}
