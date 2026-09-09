#!/bin/bash
set -euxo pipefail
apt-get update
apt-get install -y ca-certificates curl git docker.io docker-compose-plugin
systemctl enable --now docker
usermod -aG docker ubuntu
install -d -o ubuntu -g ubuntu /opt/careercraft
