import { Body, Controller, Delete, Get, Param, Patch, Post, ParseUUIDPipe } from "@nestjs/common";
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "@/common/decorators/current-user.decorator";
import type { users } from "@prisma/client";
import {
  CreateReminderDto,
  DeleteReminderResponseDto,
  ReminderResponseDto,
  UpdateReminderDto,
} from "./reminders.dto";
import { RemindersService } from "./reminders.service";

@ApiTags("reminders")
@ApiBearerAuth()
@Controller("reminders")
export class RemindersController {
  constructor(private readonly remindersService: RemindersService) {}

  @Post()
  @ApiCreatedResponse({ type: ReminderResponseDto })
  async newReminder(@CurrentUser() user: users, @Body() createReminderDto: CreateReminderDto) {
    return this.remindersService.newReminder(user.id, createReminderDto);
  }

  @Get()
  @ApiOkResponse({ type: [ReminderResponseDto] })
  async getReminders(@CurrentUser() user: users) {
    return this.remindersService.getReminders(user.id);
  }

  @Get(":id")
  @ApiOkResponse({ type: ReminderResponseDto })
  async getReminder(@CurrentUser() user: users, @Param("id", ParseUUIDPipe) id: string) {
    return this.remindersService.getReminderById(user.id, id);
  }

  @Patch(":id")
  @ApiOkResponse({ type: ReminderResponseDto })
  async updateReminder(
    @CurrentUser() user: users,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() updateReminderDto: UpdateReminderDto,
  ) {
    return this.remindersService.updateReminder(user.id, id, updateReminderDto);
  }

  @Delete(":id")
  @ApiOkResponse({ type: DeleteReminderResponseDto })
  async deleteReminder(@CurrentUser() user: users, @Param("id", ParseUUIDPipe) id: string) {
    return this.remindersService.deleteReminder(user.id, id);
  }
}
