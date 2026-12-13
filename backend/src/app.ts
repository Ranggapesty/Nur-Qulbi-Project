import express from "express";
import cors from "cors";
import helmet from "helmet";
import path from "path";

import { env } from "./config/env";
import { API_PREFIX } from "./config/constants";
import { apiLimiter } from "./middlewares/rateLimiter";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandler";
import { uploadRoot } from "./middlewares/upload";

import authRoutes from "./modules/auth/auth.routes";
import productsRoutes from "./modules/products/products.routes";
import galleryRoutes from "./modules/gallery/gallery.routes";
import contentRoutes from "./modules/content/content.routes";
import timelineRoutes from "./modules/timeline/timeline.routes";
import certificatesRoutes from "./modules/certificates/certificates.routes";
import testimonialsRoutes from "./modules/testimonials/testimonials.routes";
import faqsRoutes from "./modules/faqs/faqs.routes";
import inquiriesRoutes from "./modules/inquiries/inquiries.routes";

import { sendSuccess } from "./shared/utils/response";
import { logger } from "./lib/logger";

export function createApp(): express.Application {
  const app = express();

  app.set("trust proxy", 1);

  app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
  app.use(
    cors({
      origin: env.CORS_ORIGIN.split(",").map((o) => o.trim()),
      credentials: true,
    })
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true }));

  // Persistent uploaded images (photos survive container restarts via volume)
  app.use("/uploads", express.static(path.resolve(uploadRoot), { maxAge: "7d", immutable: true }));

  app.use(apiLimiter);

  // Health check
  app.get("/api/health", (_req, res) => {
    sendSuccess(res, { status: "ok", uptime: process.uptime() });
  });

  // Feature modules
  app.use(`${API_PREFIX}/auth`, authRoutes);
  app.use(`${API_PREFIX}/products`, productsRoutes);
  app.use(`${API_PREFIX}/gallery`, galleryRoutes);
  app.use(`${API_PREFIX}/content`, contentRoutes);
  app.use(`${API_PREFIX}/timeline`, timelineRoutes);
  app.use(`${API_PREFIX}/certificates`, certificatesRoutes);
  app.use(`${API_PREFIX}/testimonials`, testimonialsRoutes);
  app.use(`${API_PREFIX}/faqs`, faqsRoutes);
  app.use(`${API_PREFIX}/inquiries`, inquiriesRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  logger.info("Express application created");
  return app;
}
