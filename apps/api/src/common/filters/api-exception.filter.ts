import {
  Catch,
  HttpException,
  HttpStatus,
  Logger,
  type ArgumentsHost,
  type ExceptionFilter,
} from "@nestjs/common";
import { Prisma } from "@prisma/client";
import type { ApiError, FieldError } from "@rfq/shared";
import type { Request, Response } from "express";

const errorCodes: Record<number, string> = {
  400: "BAD_REQUEST",
  404: "NOT_FOUND",
  409: "CONFLICT",
  413: "PAYLOAD_TOO_LARGE",
  415: "UNSUPPORTED_MEDIA_TYPE",
  429: "RATE_LIMITED",
  503: "SERVICE_UNAVAILABLE",
};

function isFieldError(value: unknown): value is FieldError {
  return (
    !!value &&
    typeof value === "object" &&
    "field" in value &&
    typeof value.field === "string" &&
    "message" in value &&
    typeof value.message === "string"
  );
}

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApiExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();
    const requestId = String(response.getHeader("x-request-id") ?? "unknown");
    let statusCode = 500;
    let code = "INTERNAL_ERROR";
    let message = "An unexpected error occurred";
    let errors: FieldError[] | undefined;

    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      code =
        errorCodes[statusCode] ??
        (statusCode >= 500 ? "INTERNAL_ERROR" : "HTTP_ERROR");
      // Only expose expected client errors and intentionally generic readiness errors.
      if (statusCode < 500 || statusCode === 503) {
        const body = exception.getResponse();
        if (typeof body === "string") message = body;
        else {
          if ("message" in body && typeof body.message === "string")
            message = body.message;
          if ("code" in body && typeof body.code === "string") code = body.code;
          if ("errors" in body && Array.isArray(body.errors))
            errors = body.errors.filter(isFieldError);
        }
      }
    } else if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      if (exception.code === "P2025") {
        statusCode = 404;
        code = "NOT_FOUND";
        message = "Request not found";
      } else if (exception.code === "P2002" || exception.code === "P2003") {
        statusCode = 409;
        code = "CONFLICT";
        message = "The operation conflicts with existing data";
      }
    } else if (exception instanceof Error && "type" in exception) {
      // Express JSON parser exceptions occur before controller validation.
      if (exception.type === "entity.too.large") {
        statusCode = 413;
        code = "PAYLOAD_TOO_LARGE";
        message = "Request body exceeds the size limit";
      } else if (exception.type === "entity.parse.failed") {
        statusCode = 400;
        code = "BAD_REQUEST";
        message = "Invalid JSON body";
      }
    }

    if (statusCode >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(
        `Request ${requestId} ${request.method} failed (HTTP ${statusCode})`,
      );
      // Avoid logging raw DB errors or request data that can contain credentials.
    }
    const body: ApiError = {
      statusCode,
      code,
      message,
      requestId,
      ...(errors?.length ? { errors } : {}),
    };
    response.status(statusCode).json(body);
  }
}
