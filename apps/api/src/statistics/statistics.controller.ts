import { Controller, Get } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { StatisticsService } from "./statistics.service";

@ApiTags("Statistics")
@Controller("stats")
export class StatisticsController {
  constructor(private readonly statistics: StatisticsService) {}

  @Get()
  get() {
    return this.statistics.get();
  }
}
