#!/bin/sh
set -e
PORT="${PORT:-3000}"
WEBHOOK_PORT="${WEBHOOK_PORT:-8081}"

# Generate Caddyfile: always :port block; add domain block only when WEBHOOK_DOMAIN is set and non-empty
if [ -n "$WEBHOOK_DOMAIN" ]; then
  cat << EOF > /etc/caddy/Caddyfile
:${WEBHOOK_PORT} {
    reverse_proxy webhook:${PORT}
}
${WEBHOOK_DOMAIN} {
    reverse_proxy webhook:${PORT}
}
EOF
else
  cat << EOF > /etc/caddy/Caddyfile
:${WEBHOOK_PORT} {
    reverse_proxy webhook:${PORT}
}
EOF
fi

exec caddy run --config /etc/caddy/Caddyfile