import { writeFileSync } from "fs";
import { resolve } from "path";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { AppModule } from "./app.module";
import { configureApp } from "./app.setup";

async function generateOpenApi() {
  const app = await NestFactory.create(AppModule, { logger: ["error"] });
  configureApp(app);

  const swaggerConfig = new DocumentBuilder()
    .setTitle("Money Minder API")
    .setDescription("The Money Minder Financial REST API v1")
    .setVersion("1.0")
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  const outputPath = resolve(process.cwd(), "openapi.json");
  writeFileSync(outputPath, JSON.stringify(document, null, 2), "utf-8");

  await app.close();
}

generateOpenApi().catch((error) => {
  console.error("Failed to generate OpenAPI specification:", error);
  process.exit(1);
});
