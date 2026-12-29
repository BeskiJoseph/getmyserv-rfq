import { randomUUID } from "node:crypto";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { API_PREFIX, APP_NAME } from "@rfq/shared";
import type { Request, Response, NextFunction } from "express";
import helmet from "helmet";
import { ApiExceptionFilter } from "./common/filters/api-exception.filter";
import type { Environment } from "./config/environment";

export function configureApp(
  app: NestExpressApplication,
  env: Environment,
): void {
  app.setGlobalPrefix(API_PREFIX);
  app.disable("x-powered-by");
  app.use((_request: Request, response: Response, next: NextFunction) => {
    response.setHeader("X-Request-Id", randomUUID());
    next();
  });
  app.use(helmet());
  app.enableCors({
    origin: env.WEB_ORIGIN,
    methods: ["GET", "POST", "OPTIONS"],
    exposedHeaders: ["X-Request-Id"],
  });
  app.useBodyParser("json", { limit: "32kb" });
  app.useGlobalFilters(new ApiExceptionFilter());

  const config = new DocumentBuilder()
    .setTitle(APP_NAME)
    .setDescription(
      "Sample-data Request for Quotation API. Creation is public; not for real customer data.",
    )
    .setVersion("1.0")
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup("api/docs", app, document);
}
