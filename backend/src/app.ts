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
import { lightJourneyRouter } from "./modules/light-journey/light-journey.routes";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.FRONTEND_URL,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());

  app.get("/api/v1/health", (_req, res) => {
    res.json({
      success: true,
      message: "TemaniHati API berjalan normal",
      timestamp: new Date().toISOString(),
    });
  });

  app.use("/api/v1/auth", authRouter);
  app.use("/api/v1/light-journey", lightJourneyRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
