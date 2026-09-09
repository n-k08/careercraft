# Architecture

Nginx is the sole public production service. It serves the frontend container and proxies `/api/` and `/health` to Express. Express connects to MongoDB on an internal Docker network. Prometheus scrapes `/metrics`. Production Compose has no backend or MongoDB host port.
