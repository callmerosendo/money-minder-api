import { Controller, Get, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiOkResponse, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "@/common/decorators/current-user.decorator";
import { CashFlowItemResponseDto } from "@/reports/reports.dto";
import type { users } from "@prisma/client";
import {
  CashFlowDto,
  CategoriesDto,
  FinancialSummaryMonthlyDto,
  FinancialSummaryMonthlyResponseDto,
  FinancialSummaryYearlyDto,
  FinancialSummaryYearlyResponseDto,
  RecentTransactionResponseDto,
  RecentTransactionsDto,
  YearlyCategoriesResponseDto,
} from "./specials.dto";
import { SpecialsService } from "./specials.service";

@ApiTags("specials")
@ApiBearerAuth()
@Controller("specials")
export class SpecialsController {
  constructor(private readonly specialsService: SpecialsService) {}

  @Get("financial-summary-yearly")
  @ApiOkResponse({ type: FinancialSummaryYearlyResponseDto })
  async getFinancialSummaryYearly(
    @CurrentUser() user: users,
    @Query() dto: FinancialSummaryYearlyDto,
  ) {
    return this.specialsService.getFinancialSummaryYearly(user.id, dto.year);
  }

  @Get("financial-summary-monthly")
  @ApiOkResponse({ type: FinancialSummaryMonthlyResponseDto })
  async getFinancialSummaryMonthly(
    @CurrentUser() user: users,
    @Query() dto: FinancialSummaryMonthlyDto,
  ) {
    return this.specialsService.getFinancialSummaryMonthly(user.id, dto.month, dto.year);
  }

  @Get("cash-flow")
  @ApiOkResponse({ type: [CashFlowItemResponseDto] })
  async getCashFlow(@CurrentUser() user: users, @Query() dto: CashFlowDto) {
    return this.specialsService.getCashFlow(user.id, dto.year);
  }

  @Get("yearly-categories")
  @ApiOkResponse({ type: YearlyCategoriesResponseDto })
  async getCategories(@CurrentUser() user: users, @Query() dto: CategoriesDto) {
    return this.specialsService.getCategories(user.id, dto.year);
  }

  @Get("recent-transactions")
  @ApiOkResponse({ type: [RecentTransactionResponseDto] })
  async getRecentTransactions(@CurrentUser() user: users, @Query() dto: RecentTransactionsDto) {
    return this.specialsService.getRecentTransactions(user.id, dto.year);
  }
}
