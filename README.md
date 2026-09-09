# CareerCraft

AI-powered career development platform for resumes, job-description analysis, ATS optimisation, portfolios and career analytics.

```mermaid
flowchart TD
  User --> Nginx
  Nginx --> Frontend
  Nginx --> Backend
  Backend --> MongoDB
  GitHub --> GitHubActions
  GitHubActions --> Tests
  GitHubActions --> Trivy
  GitHubActions --> GHCR
  GHCR --> EC2
  EC2 --> Nginx
```

## Local setup

Copy `.env.example` to `.env`, set a strong `JWT_SECRET`, then run `docker compose up --build`. Visit `http://localhost:8080`; `http://localhost:4000/health` is bound only to localhost. On Windows use the same Docker commands; `make` targets are optional convenience commands.

## Operations

CI validates both workspaces. Main pushes build immutable `sha-<commit>` and `latest` GHCR images; Trivy reports critical findings. Production uses `docker-compose.prod.yml` behind Nginx. Terraform provisions an EC2 instance; see `terraform/README.md`. Prometheus can scrape backend `/metrics`; Grafana is intentionally left for deployment-specific dashboard provisioning.

MongoDB is persistent only through its Docker volume. Back up that volume/database before upgrades; managed MongoDB is a recommended future production upgrade. Single-instance Compose updates are health-checked but cannot guarantee zero downtime.

## Environment and security

Use `.env.example` for local Compose and the component examples for direct runs. Do not commit secrets. Dependabot keeps npm, Actions and Docker dependencies current. Images are multi-stage/minimal where applicable, the backend runs as non-root, and database/backend production ports stay private.

Recommended branches: `feature/*` → PR/CI → `develop` → validation → `main` → deployment. Require PR review, passing checks, and no force-pushes on `main` in GitHub settings.

## Screenshots

Placeholders: CareerCraft dashboard · Docker containers · successful Actions pipeline · GHCR images · EC2 · Grafana dashboard.
