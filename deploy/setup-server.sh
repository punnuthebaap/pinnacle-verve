#!/usr/bin/env bash
# One-time preparation of a fresh Ubuntu 22.04/24.04 server (tested target: Oracle Cloud Ampere A1).
# Installs Docker + rclone, opens ports 80/443 in the host firewall, turns on automatic security
# updates, adds swap on small machines and schedules the nightly backup. Safe to re-run.
#   sudo bash deploy/setup-server.sh
set -euo pipefail

if [[ $EUID -ne 0 ]]; then echo "run with sudo" >&2; exit 1; fi
DEPLOY_DIR="$(cd "$(dirname "$0")" && pwd)"
APP_USER="${SUDO_USER:-ubuntu}"

echo "== packages"
export DEBIAN_FRONTEND=noninteractive
apt-get update -q
apt-get upgrade -yq
apt-get install -yq ca-certificates curl git gnupg unattended-upgrades rclone iptables-persistent

echo "== docker"
if ! command -v docker >/dev/null; then
  install -m 0755 -d /etc/apt/keyrings
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  chmod a+r /etc/apt/keyrings/docker.asc
  . /etc/os-release
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu ${VERSION_CODENAME} stable" \
    > /etc/apt/sources.list.d/docker.list
  apt-get update -q
  apt-get install -yq docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
fi
systemctl enable --now docker
usermod -aG docker "$APP_USER"

echo "== firewall (host)"
# Oracle's Ubuntu images ship iptables rules that reject everything except SSH. Allow web traffic
# ahead of the REJECT rule. (The VCN security list must allow 80/443 too; see docs/DEPLOYMENT.md.)
for rule in "-p tcp --dport 80" "-p tcp --dport 443" "-p udp --dport 443"; do
  # shellcheck disable=SC2086
  if ! iptables -C INPUT $rule -m state --state NEW -j ACCEPT 2>/dev/null; then
    reject=$(iptables -L INPUT --line-numbers -n | awk '$2 == "REJECT" {print $1; exit}')
    # shellcheck disable=SC2086
    if [[ -n "$reject" ]]; then iptables -I INPUT "$reject" $rule -m state --state NEW -j ACCEPT
    else iptables -A INPUT $rule -m state --state NEW -j ACCEPT; fi
  fi
done
netfilter-persistent save

echo "== automatic security updates"
dpkg-reconfigure -f noninteractive unattended-upgrades

echo "== swap"
if [[ $(swapon --show | wc -l) -eq 0 && $(awk '/MemTotal/ {print $2}' /proc/meminfo) -lt 8000000 ]]; then
  fallocate -l 4G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
  grep -q '^/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

echo "== nightly backup (02:30 IST = 21:00 UTC)"
cat > /etc/cron.d/pinnacle-verve-backup <<EOF
0 21 * * * $APP_USER bash $DEPLOY_DIR/backup.sh >> /var/log/pinnacle-verve-backup.log 2>&1
EOF
touch /var/log/pinnacle-verve-backup.log && chown "$APP_USER" /var/log/pinnacle-verve-backup.log
mkdir -p /var/backups/pinnacle-verve && chown "$APP_USER" /var/backups/pinnacle-verve

echo "done. Log out and back in (docker group), then continue with docs/DEPLOYMENT.md step 6."
