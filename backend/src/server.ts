import { createApp } from "./app";
import { env } from "./config/env";
import { logger } from "./lib/logger";
import { prisma } from "./config/database";

async function bootstrap(): Promise<void> {
  try {
    await prisma.$connect();
    logger.info("Database connected");

    const app = createApp();
    const server = app.listen(env.PORT, () => {
      logger.info(`API listening on http://localhost:${env.PORT}`);
    });

    const shutdown = async (signal: string) => {
      logger.info(`${signal} received, shutting down`);
      server.close(async () => {
        await prisma.$disconnect();
        process.exit(0);
      });
    };

    process.on("SIGINT", () => void shutdown("SIGINT"));
    process.on("SIGTERM", () => void shutdown("SIGTERM"));
  } catch (err) {
    logger.error("Failed to start server", err);
    process.exit(1);
  }
}

void bootstrap();
