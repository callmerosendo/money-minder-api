import { Body, Controller, Get, Patch } from "@nestjs/common";
import { ApiBearerAuth, ApiOkResponse, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "@/common/decorators/current-user.decorator";
import type { users } from "@prisma/client";
import { UpdateUserDto, UserResponseDto } from "./users.dto";
import { UsersService } from "./users.service";

@ApiTags("Users")
@ApiBearerAuth()
@Controller("users")
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get("me")
  @ApiOkResponse({ type: UserResponseDto })
  async getProfile(@CurrentUser() user: users) {
    return this.usersService.getProfile(user.id);
  }

  @Patch("me")
  @ApiOkResponse({ type: UserResponseDto })
  async updateProfile(@CurrentUser() user: users, @Body() dto: UpdateUserDto) {
    return this.usersService.updateProfile(user.id, dto);
  }
}
