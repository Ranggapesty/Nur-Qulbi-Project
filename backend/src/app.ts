import express from "express";
import cors from "cors";
import helmet from "helmet";
import path from "path";

import { env, isDevelopment } from "./config/env";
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

import { sendSuccess } from "./shared/utils/response";
import { logger } from "./lib/logger";
import { catalogVersionBump } from "./middlewares/catalogVersionBump";

export function createApp(): express.Application {
  const app = express();

  app.set("trust proxy", 1);

  app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
  const allowedOrigins = env.CORS_ORIGIN.split(",").map((o) => o.trim()).filter(Boolean);
  const allowVercelPreview = allowedOrigins.includes("https://*.vercel.app");
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) {
          callback(null, true);
          return;
        }
        if (allowedOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        if (allowVercelPreview && /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin)) {
          callback(null, true);
          return;
        }
        if (isDevelopment && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
          callback(null, true);
          return;
        }
        callback(null, false);
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true }));

  // Persistent uploaded images (photos survive container restarts via volume)
  app.use("/uploads", express.static(path.resolve(uploadRoot), { maxAge: "1y", immutable: true }));

  app.use(apiLimiter);
  app.use(catalogVersionBump);

  app.use(`${API_PREFIX}`, (req, res, next) => {
    if (
      req.method === "GET" &&
      /^\/(products|gallery|content|timeline|certificates|testimonials|faqs)(\/|$)/.test(req.path) &&
      !req.path.startsWith("/products/admin/") &&
      !req.path.startsWith("/testimonials/admin") &&
      req.path !== "/products/catalog-version"
    ) {
      res.setHeader("Cache-Control", "public, max-age=0, s-maxage=30, stale-while-revalidate=60");
    }
    next();
  });

  // Health check
  app.get("/api/health", (_req, res) => {
    res.setHeader("Cache-Control", "no-store");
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

  app.use(notFoundHandler);
  app.use(errorHandler);

  logger.info("Express application created");
  return app;
}
