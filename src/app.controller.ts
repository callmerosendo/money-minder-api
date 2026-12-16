import { Controller, Get } from "@nestjs/common";
import { ApiOkResponse, ApiTags } from "@nestjs/swagger";
import { Public } from "@/common/decorators/public.decorator";
import { AppService } from "./app.service";

@ApiTags("App")
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Public()
  @Get("hello")
  @ApiOkResponse({ type: String, description: "Returns a greeting message" })
  getHello(): string {
    return this.appService.getHello();
  }

  @Public()
  @Get("ping")
  @ApiOkResponse({ type: String, description: "Health ping" })
  getPing(): string {
    return "pong 🎾";
  }
}
