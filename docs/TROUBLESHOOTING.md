# Troubleshooting

Use `docker compose config`, `docker compose ps`, and `docker compose logs -f`. If MongoDB is unhealthy, inspect its volume and connection URI. If `/health` fails, inspect backend logs and database status. For frontend API issues, verify `/api/` proxy routing. For GHCR/EC2 errors verify package visibility, registry token scope, SSH security-group CIDR and GitHub secret names. Run `terraform validate` after `terraform init`.
