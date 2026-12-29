import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { API_PREFIX } from "@rfq/shared";
import { AppModule } from "./app.module";
import { getApiPort } from "./config/environment";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix(API_PREFIX);
  app.enableShutdownHooks();
  await app.listen(getApiPort(), "0.0.0.0");
}

void bootstrap().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "API startup failed");
  process.exitCode = 1;
});
