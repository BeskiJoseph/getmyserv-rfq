import { Controller, Get } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { CATEGORIES, CITIES } from "@rfq/shared";

@ApiTags("Catalog")
@Controller()
export class CatalogController {
  @Get("categories")
  categories() {
    return { data: CATEGORIES };
  }

  @Get("cities")
  cities() {
    return { data: CITIES };
  }
}
