import path from "path";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env";
import {
  errorHandler,
  notFoundHandler,
} from "./middlewares/error.middleware";
import { authRouter } from "./modules/auth/auth.routes";
import { adminRouter } from "./modules/admin/admin.routes";
import { articlesRouter } from "./modules/articles/articles.routes";
import { coursesRouter } from "./modules/courses/courses.routes";
import { doaRouter } from "./modules/doa/doa.routes";
import { eventsRouter } from "./modules/events/events.routes";
import { invoicesRouter } from "./modules/invoices/invoices.routes";
import { lightJourneyRouter } from "./modules/light-journey/light-journey.routes";
import { profileRouter } from "./modules/profile/profile.routes";
import { seoRouter } from "./modules/seo/seo.routes";
import { tadabburRouter } from "./modules/tadabbur/tadabbur.routes";
import { uploadRouter } from "./modules/upload/upload.routes";

export function createApp() {
  const app = express();

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
    }),
  );
  app.use(
    cors({
      origin: env.FRONTEND_URL,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());
  app.use("/uploads", express.static(path.resolve(process.cwd(), "uploads")));

  app.get("/api/v1/health", (_req, res) => {
    res.json({
      success: true,
      message: "TemaniHati API berjalan normal",
      timestamp: new Date().toISOString(),
    });
  });

  app.use("/api/v1/auth", authRouter);
  app.use("/api/v1/admin", adminRouter);
  app.use("/api/v1/articles", articlesRouter);
  app.use("/api/v1/courses", coursesRouter);
  app.use("/api/v1/doa", doaRouter);
  app.use("/api/v1/events", eventsRouter);
  app.use("/api/v1/invoices", invoicesRouter);
  app.use("/api/v1/upload", uploadRouter);
  app.use("/api/v1/light-journey", lightJourneyRouter);
  app.use("/api/v1/profile", profileRouter);
  app.use("/api/v1/tadabbur", tadabburRouter);
  app.use("/", seoRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
