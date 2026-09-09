#!/usr/bin/env sh
set -eu
tag=${1:?Usage: scripts/rollback.sh sha-<commit>}
: "${GHCR_OWNER:?Set GHCR_OWNER}"
export FRONTEND_IMAGE="ghcr.io/$GHCR_OWNER/careercraft-frontend:$tag"
export BACKEND_IMAGE="ghcr.io/$GHCR_OWNER/careercraft-backend:$tag"
docker compose -f docker-compose.prod.yml pull
docker compose -f docker-compose.prod.yml up -d
