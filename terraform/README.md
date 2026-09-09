# Terraform

Use an Ubuntu 22.04 AMI for the chosen region. Copy example values into an ignored `terraform.tfvars`, then run `terraform init`, `terraform fmt`, `terraform validate`, and `terraform apply`. Restrict `allowed_ssh_cidr` to a trusted public IP/CIDR; never use `0.0.0.0/0` for SSH.
