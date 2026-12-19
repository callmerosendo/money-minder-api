import { Public } from "@/common";
import { Controller, Get } from "@nestjs/common";
import { ApiOkResponse, ApiProperty, ApiTags } from "@nestjs/swagger";
import { SkipThrottle } from "@nestjs/throttler";

export class HealthCheckResponseDto {
  @ApiProperty({ example: "ok" })
  status: string = "";
}

@ApiTags("Health")
@Controller("health")
export class HealthController {
  @Public()
  @Get()
  @SkipThrottle()
  @ApiOkResponse({ type: HealthCheckResponseDto })
  check() {
    return { status: "ok" };
  }
}
