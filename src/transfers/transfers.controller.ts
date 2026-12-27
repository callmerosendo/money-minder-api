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
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiExtraModels,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  getSchemaPath,
} from "@nestjs/swagger";
import { AccountMovementResponseDto } from "@/accounts/accounts.dto";
import {
  HardDeleteTransactionResponseDto,
  TransactionResponseDto,
} from "@/transactions/transactions.dto";
import { CurrentUser } from "@/common/decorators/current-user.decorator";
import type { users } from "@prisma/client";
import {
  CreateTransferDto,
  DeleteTransferDto,
  GetTransfersDto,
  PaginatedTransferResponseDto,
  ReverseTransferDto,
  TransferResponseDto,
  UpdateTransferDto,
} from "./transfers.dto";
import { TransfersService } from "./transfers.service";

@ApiTags("transfers")
@ApiBearerAuth()
@Controller("transfers")
export class TransfersController {
  constructor(private readonly transfersService: TransfersService) {}

  @Post()
  @ApiOperation({
    summary: "Create a transfer; fees debit the source but are not income/expense transactions",
  })
  @ApiCreatedResponse({ type: TransferResponseDto })
  async create(@CurrentUser() user: users, @Body() dto: CreateTransferDto) {
    return this.transfersService.create(user.id, dto);
  }

  @Get()
  @ApiOkResponse({ type: PaginatedTransferResponseDto })
  async list(@CurrentUser() user: users, @Query() dto: GetTransfersDto) {
    return this.transfersService.list(user.id, dto);
  }

  @Get(":transactionId")
  @ApiOkResponse({ type: TransferResponseDto })
  async getById(
    @CurrentUser() user: users,
    @Param("transactionId", ParseUUIDPipe) transactionId: string,
  ) {
    return this.transfersService.getById(user.id, transactionId);
  }

  @Get(":transactionId/movements")
  @ApiOkResponse({ type: [AccountMovementResponseDto] })
  async getMovements(
    @CurrentUser() user: users,
    @Param("transactionId", ParseUUIDPipe) transactionId: string,
  ) {
    return this.transfersService.getMovements(user.id, transactionId);
  }

  @Patch(":transactionId")
  @ApiOkResponse({ type: TransferResponseDto })
  async update(
    @CurrentUser() user: users,
    @Param("transactionId", ParseUUIDPipe) transactionId: string,
    @Body() dto: UpdateTransferDto,
  ) {
    return this.transfersService.update(user.id, transactionId, dto);
  }

  @Delete(":transactionId")
  @ApiOperation({
    summary: "Reverse a transfer by default; hard delete only with ?hard=true",
  })
  @ApiExtraModels(TransactionResponseDto, HardDeleteTransactionResponseDto)
  @ApiOkResponse({
    schema: {
      oneOf: [
        { $ref: getSchemaPath(TransactionResponseDto) },
        { $ref: getSchemaPath(HardDeleteTransactionResponseDto) },
      ],
    },
  })
  async remove(
    @CurrentUser() user: users,
    @Param("transactionId", ParseUUIDPipe) transactionId: string,
    @Query() dto: DeleteTransferDto,
  ) {
    return this.transfersService.remove(user.id, transactionId, dto);
  }

  @Post(":transactionId/reverse")
  @ApiCreatedResponse({ type: TransactionResponseDto })
  async reverse(
    @CurrentUser() user: users,
    @Param("transactionId", ParseUUIDPipe) transactionId: string,
    @Body() dto: ReverseTransferDto,
  ) {
    return this.transfersService.reverse(user.id, transactionId, dto);
  }
}
