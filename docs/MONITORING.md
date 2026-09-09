# Monitoring

Backend exposes Prometheus-safe process and HTTP duration metrics at `/metrics`; do not expose it publicly without access control. `monitoring/prometheus/prometheus.yml` targets the internal backend. Start the optional stack with `docker compose -f docker-compose.prod.yml --profile monitoring up -d`; Grafana is bound to `127.0.0.1:3000`, so access it through an SSH tunnel. Dashboard design is environment-specific.
