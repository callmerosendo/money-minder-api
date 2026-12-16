import { Controller, Get } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { Public } from "@/common/decorators/public.decorator";
import { PhrasesService } from "./phrases.service";
import { SkipThrottle } from "@nestjs/throttler";

@ApiTags("phrases")
@Controller("phrases")
export class PhrasesController {
  constructor(private readonly phrasesService: PhrasesService) {}

  @Public()
  @Get("daily-phrase")
  @SkipThrottle()
  async getPhrases() {
    return this.phrasesService.getDailyPhrase();
  }
}
