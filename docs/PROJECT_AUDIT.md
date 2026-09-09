# Project audit

Audited before DevOps changes. Frontend: React 18.3 with Vite 5.4, feature-based UI. Backend: Node ESM, Express 4.19 and Mongoose 8.8 modular monolith. MongoDB stores users, resumes, job-description analyses, portfolios and analytics. JWT bearer tokens protect authenticated routes; portfolios have a public slug route.

Ports were Vite 5173 and Express 4000. Existing Dockerfiles ran development servers; Compose exposed MongoDB and used a static development JWT secret. A single GitHub workflow only installed and built workspaces. No test command/linter was defined.

API: `/health`, `/api/v1/auth` (register, login, me), `/resumes`, `/jd`, `/portfolios`, and `/analytics`; detail routes remain in source. Backend environment: `NODE_ENV`, `PORT`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `LLM_*`, `CLIENT_URL`, `ALLOWED_ORIGINS`. Frontend environment: `VITE_API_BASE_URL`, `VITE_PUBLIC_APP_URL`.
