# Security

Helmet, restrictive CORS, request-size limits and rate limiting protect Express. Logs are structured and do not include request bodies or authorization headers. Secrets enter through environment variables/GitHub Secrets, never images. Trivy and Dependabot are enabled. MongoDB is internal-only. Add TLS before public production.
