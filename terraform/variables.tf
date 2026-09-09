variable "aws_region" { type = string, default = "ap-south-1" }
variable "instance_type" { type = string, default = "t3.small" }
variable "key_name" { type = string }
variable "allowed_ssh_cidr" { type = string, description = "Trusted CIDR permitted to SSH" }
variable "ami_id" { type = string, description = "Ubuntu 22.04 LTS AMI ID for the selected region" }
