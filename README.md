# AI-Powered Autonomous Resume & Portfolio Builder

Production-grade SaaS scaffold for an AI-assisted resume and portfolio platform with job-description-driven optimization.

## What is in this repo

- `docs/ARCHITECTURE.md`: HLD, LLD, schemas, APIs, event flow, SOLID mapping, roadmap, deployment, and resume bullets.
- `backend/`: Modular monolith Node.js + Express + MongoDB backend using controller -> service -> repository layering.
- `frontend/`: Feature-based React client aligned to backend bounded contexts.
- `docker-compose.yml`: Local stack for API, web, and MongoDB.

## Core engineering choices

- Modular monolith first, split-ready later.
- In-process event bus for async workflows, swappable with Kafka/SQS without changing business services.
- AI providers hidden behind contracts so heuristic local implementations can be replaced by embeddings + LLM services.
- Resume optimization built as composable strategies instead of a single opaque prompt.

## Quick start

```bash
npm install
npm run dev --workspace backend
npm run dev --workspace frontend
```

Backend env file: `backend/.env`
Frontend env file: `frontend/.env`

## Current state

This repository is intentionally scaffolded with production-oriented module boundaries, design patterns, and representative business logic. It is designed to be extended into a full SaaS product without rewriting the architecture.

## What is ready now

- Login and registration work through the webpage.
- User accounts, resumes, analyses, portfolios, and analytics are stored in MongoDB.
- Sessions are persisted in browser local storage after login.
- Published portfolios now have a public frontend route at `/portfolio/:slug`.

## Deployment notes

Recommended split:

- Deploy `backend/` as a Node web service on Render.
- Deploy `frontend/` as a static site on Vercel or Render.

Environment variables:

- Backend example: `backend/.env.example`
- Frontend example: `frontend/.env.example`

Vercel frontend:

- Set the project root to `frontend/`.
- Build command: `npm run build`
- Output directory: `dist`
- `frontend/vercel.json` includes an SPA rewrite to `index.html`.

Render backend:

- Root directory: `backend/`
- Build command: `npm install`
- Start command: `npm start`
- Health check path: `/health`

Render frontend:

- Root directory: `frontend/`
- Build command: `npm install && npm run build`
- Publish directory: `dist`
- Add a rewrite rule in the Render dashboard:
  Source: `/*`
  Destination: `/index.html`
  Action: `Rewrite`
