# CI/CD

Pull requests and pushes run lint, tests and builds. Main builds/pushes `latest` and immutable `sha-<commit>` images to GHCR. Trivy reports critical filesystem/image vulnerabilities without failing existing pipelines (`exit-code: 0`); make it blocking after remediation. Deploy requires a protected production environment and EC2 secrets.
