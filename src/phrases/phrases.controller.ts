import { Controller, Get } from "@nestjs/common";
import { ApiOkResponse, ApiTags } from "@nestjs/swagger";
import { Public } from "@/common/decorators/public.decorator";
import { Quote } from "./phrases.dto";
import { PhrasesService } from "./phrases.service";
import { SkipThrottle } from "@nestjs/throttler";

@ApiTags("phrases")
@Controller("phrases")
export class PhrasesController {
  constructor(private readonly phrasesService: PhrasesService) {}

  @Public()
  @Get("daily-phrase")
  @SkipThrottle()
  @ApiOkResponse({ type: Quote })
  async getPhrases() {
    return this.phrasesService.getDailyPhrase();
  }
}
