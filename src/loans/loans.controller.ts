import { Body, Controller, Delete, Get, Param, Patch, Post, ParseUUIDPipe } from "@nestjs/common";
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "@/common/decorators/current-user.decorator";
import type { users } from "@prisma/client";
import {
  AddPaymentDto,
  CreateLoanDto,
  DeleteLoanResponseDto,
  EditLoanDto,
  EditPaymentDto,
  LoanPaymentResponseDto,
  LoanResponseDto,
} from "./loans.dto";
import { LoansService } from "./loans.service";

@ApiTags("loans")
@ApiBearerAuth()
@Controller("loans")
export class LoansController {
  constructor(private readonly loansService: LoansService) {}

  @Post()
  @ApiCreatedResponse({ type: LoanResponseDto })
  async newLoan(@CurrentUser() user: users, @Body() createLoanDto: CreateLoanDto) {
    return this.loansService.newLoan(user.id, createLoanDto);
  }

  @Get()
  @ApiOkResponse({ type: [LoanResponseDto] })
  async getLoans(@CurrentUser() user: users) {
    return this.loansService.getLoans(user.id);
  }

  @Get(":loanId")
  @ApiOkResponse({ type: LoanResponseDto })
  async getLoan(@CurrentUser() user: users, @Param("loanId", ParseUUIDPipe) loanId: string) {
    return this.loansService.getLoanById(user.id, loanId);
  }

  @Patch(":loanId")
  @ApiOkResponse({ type: LoanResponseDto })
  async editLoan(
    @CurrentUser() user: users,
    @Param("loanId", ParseUUIDPipe) loanId: string,
    @Body() editLoanDto: EditLoanDto,
  ) {
    return this.loansService.editLoan(user.id, loanId, editLoanDto);
  }

  @Delete(":loanId")
  @ApiOkResponse({ type: DeleteLoanResponseDto })
  async deleteLoan(@CurrentUser() user: users, @Param("loanId", ParseUUIDPipe) loanId: string) {
    return this.loansService.deleteLoan(user.id, loanId);
  }

  @Post(":loanId/payments")
  @ApiCreatedResponse({ type: LoanPaymentResponseDto })
  async addPayment(
    @CurrentUser() user: users,
    @Param("loanId", ParseUUIDPipe) loanId: string,
    @Body() addPaymentDto: AddPaymentDto,
  ) {
    return this.loansService.addPayment(user.id, loanId, addPaymentDto);
  }

  @Patch(":loanId/payments/:paymentId")
  @ApiOkResponse({ type: LoanPaymentResponseDto })
  async editPayment(
    @CurrentUser() user: users,
    @Param("loanId", ParseUUIDPipe) loanId: string,
    @Param("paymentId", ParseUUIDPipe) paymentId: string,
    @Body() editPaymentDto: EditPaymentDto,
  ) {
    return this.loansService.editPayment(user.id, loanId, paymentId, editPaymentDto);
  }

  @Delete(":loanId/payments/:paymentId")
  @ApiOkResponse({ type: DeleteLoanResponseDto })
  async deletePayment(
    @CurrentUser() user: users,
    @Param("loanId", ParseUUIDPipe) loanId: string,
    @Param("paymentId", ParseUUIDPipe) paymentId: string,
  ) {
    return this.loansService.deletePayment(user.id, loanId, paymentId);
  }
}
