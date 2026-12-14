#!/usr/bin/env bash
set -euo pipefail

export PATH="/usr/local/node22/bin:$PATH"
cd /opt/estuda-mais

if [[ ! -f /etc/estuda-mais/estuda-mais.env ]]; then
  echo "faltando /etc/estuda-mais/estuda-mais.env" >&2
  exit 1
fi

set -a
# shellcheck disable=SC1091
. /etc/estuda-mais/estuda-mais.env
set +a

export NODE_ENV=development
npm ci --include=dev
node scripts/migrate.mjs

export NODE_ENV=production
npm run build

chown -R estuda:estuda /opt/estuda-mais
systemctl restart estuda-mais
sleep 2
systemctl is-active estuda-mais
curl -fsS -o /dev/null -w "home:%{http_code}\n" https://estuda-mais.143-95-220-102.sslip.io/
