# Deployment

Provision with Terraform, clone/copy this repository to `/opt/careercraft`, create a protected production environment file, log in to GHCR, then run `docker compose -f docker-compose.prod.yml up -d`. Use immutable SHA tags. HTTPS certificates are not provisioned: terminate TLS with a load balancer or extend Nginx/certbot before internet production use.

Rollback: set `FRONTEND_IMAGE` and `BACKEND_IMAGE` to a prior immutable SHA and run `scripts/rollback.sh sha-<commit>` with `GHCR_OWNER` set.
