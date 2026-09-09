import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import mongoose from "mongoose";
import { createContainer } from "./container.js";
import { env } from "../config/env.js";
import { createAuthRouter } from "../modules/auth/routes/auth.routes.js";
import { createResumeRouter } from "../modules/resume/routes/resume.routes.js";
import { createJdIntelligenceRouter } from "../modules/jd-intelligence/routes/jd-intelligence.routes.js";
import { createPortfolioRouter } from "../modules/portfolio/routes/portfolio.routes.js";
import { createAnalyticsRouter } from "../modules/analytics/routes/analytics.routes.js";
import { AppError, errorHandler, notFoundHandler } from "../shared/http/errors.js";
import { httpRequestDuration, metricsRegistry } from "../observability/metrics.js";

export const createApp = () => {
  const app = express();
  const container = createContainer();

  app.set("trust proxy", 1);
  app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: false }));
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || env.allowedOrigins.includes(origin)) {
          callback(null, true);
          return;
        }

        callback(new AppError("Origin not allowed", 403));
      },
      credentials: true
    })
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(
    rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: true, legacyHeaders: false })
  );
  app.use((req, res, next) => {
    const startedAt = process.hrtime.bigint();
    res.on("finish", () => {
      const duration = Number(process.hrtime.bigint() - startedAt) / 1e9;
      const route = req.route?.path || req.baseUrl || req.path;
      httpRequestDuration.labels(req.method, route, String(res.statusCode)).observe(duration);
      console.log(JSON.stringify({ timestamp: new Date().toISOString(), level: "info", service: "careercraft-backend", request: `${req.method} ${req.path}`, status: res.statusCode, durationMs: Math.round(duration * 1000) }));
    });
    next();
  });

  const endpointMap = {
    health: "/health",
    auth: "/api/v1/auth",
    resumes: "/api/v1/resumes",
    jdIntelligence: "/api/v1/jd",
    portfolios: "/api/v1/portfolios",
    analytics: "/api/v1/analytics"
  };

  app.get("/", (_req, res) => {
    res.status(200).json({
      success: true,
      data: {
        name: "Resume Portfolio Builder API",
        message: "Backend is running",
        endpoints: endpointMap
      }
    });
  });

  app.get("/api/v1", (_req, res) => {
    res.status(200).json({
      success: true,
      data: {
        message: "API base route",
        endpoints: endpointMap
      }
    });
  });

  app.get("/health", (_req, res) => {
    const database = mongoose.connection.readyState === 1 ? "connected" : "disconnected";
    const statusCode = database === "connected" ? 200 : 503;
    res.status(statusCode).json({ status: database === "connected" ? "healthy" : "degraded", service: "careercraft-backend", database });
  });

  app.get("/metrics", async (_req, res) => {
    res.set("Content-Type", metricsRegistry.contentType);
    res.end(await metricsRegistry.metrics());
  });

  app.use("/api/v1/auth", createAuthRouter(container));
  app.use("/api/v1/resumes", createResumeRouter(container));
  app.use("/api/v1/jd", createJdIntelligenceRouter(container));
  app.use("/api/v1/portfolios", createPortfolioRouter(container));
  app.use("/api/v1/analytics", createAnalyticsRouter(container));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
