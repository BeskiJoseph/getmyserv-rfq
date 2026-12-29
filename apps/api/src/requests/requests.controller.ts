import { Body, Controller, Get, Param, Post, Query } from "@nestjs/common";
import { ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import {
  createRequestSchema,
  listRequestsSchema,
  requestIdSchema,
  type CreateRequest,
  type ListRequestsQuery,
} from "@rfq/shared";
import { SchemaValidationPipe } from "../common/pipes/schema-validation.pipe";
import {
  createRequestBody,
  listRequestQueries,
  requestItemSchema,
  requestListResponseSchema,
} from "./requests.docs";
import { RequestsService } from "./requests.service";

@ApiTags("Requests")
@Controller("requests")
export class RequestsController {
  constructor(private readonly requests: RequestsService) {}

  @Post()
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  @ApiOperation({ summary: "Create a sample service request" })
  @createRequestBody()
  @ApiResponse({
    status: 201,
    description: "Created request, with zero quotations",
    schema: requestItemSchema,
  })
  @ApiResponse({ status: 400, description: "Invalid request data" })
  create(
    @Body(new SchemaValidationPipe(createRequestSchema)) input: CreateRequest,
  ) {
    return this.requests.create(input);
  }

  @Get()
  @ApiOperation({ summary: "List, filter, search and sort service requests" })
  @listRequestQueries()
  @ApiResponse({
    status: 200,
    description: "Paginated requests with database-derived quotation counts",
    schema: requestListResponseSchema,
  })
  list(
    @Query(new SchemaValidationPipe(listRequestsSchema))
    query: ListRequestsQuery,
  ) {
    return this.requests.list(query);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get public request details" })
  @ApiResponse({
    status: 200,
    description: "Request details",
    schema: requestItemSchema,
  })
  @ApiResponse({ status: 404, description: "Request not found" })
  findOne(@Param("id", new SchemaValidationPipe(requestIdSchema)) id: string) {
    return this.requests.findOne(id);
  }
}
