import dotenv from "dotenv";

dotenv.config();

const parseOrigins = (value) =>
  String(value || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
const allowedOrigins = parseOrigins(process.env.ALLOWED_ORIGINS);
const defaultAllowedOrigins = Array.from(
  new Set([
    clientUrl,
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174"
  ])
);

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT || 4000),
  mongodbUri: process.env.MONGODB_URI || "mongodb://localhost:27017/resume_builder",
  jwtSecret: process.env.JWT_SECRET || "development-secret",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "1d",
  llmApiKey: process.env.LLM_API_KEY || "",
  llmBaseUrl: process.env.LLM_BASE_URL || "https://api.openai.com/v1",
  llmModel: process.env.LLM_MODEL || "gpt-4o-mini",
  clientUrl,
  allowedOrigins: allowedOrigins.length ? allowedOrigins : defaultAllowedOrigins
};
