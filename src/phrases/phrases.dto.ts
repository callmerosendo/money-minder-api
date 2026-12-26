import { ApiProperty } from "@nestjs/swagger";

export class Quote {
  @ApiProperty()
  phrase: string = "";

  @ApiProperty()
  movie: string = "";

  @ApiProperty()
  character: string = "";
}
