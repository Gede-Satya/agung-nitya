#!/bin/sh
set -e

mkdir -p \
    /tmp/bootstrap/cache \
    /tmp/storage/app/private \
    /tmp/storage/app/public \
    /tmp/storage/framework/cache/data \
    /tmp/storage/framework/sessions \
    /tmp/storage/framework/testing \
    /tmp/storage/framework/views \
    /tmp/storage/logs \
    /tmp/uploads \
    /tmp/caddy/config \
    /tmp/caddy/data

if [ "${DB_CONNECTION:-sqlite}" = "sqlite" ]; then
    DB_FILE="${DB_DATABASE:-/tmp/database.sqlite}"
    if [ ! -f "$DB_FILE" ] && [ -f /app/database/seed.sqlite ]; then
        mkdir -p "$(dirname "$DB_FILE")"
        cp /app/database/seed.sqlite "$DB_FILE"
        chmod 664 "$DB_FILE" || true
    fi
fi

if [ -z "${APP_KEY:-}" ]; then
    echo "WARNING: APP_KEY is not set. Generating an ephemeral key for this container instance. Set APP_KEY in Vercel Environment Variables for persistent sessions and encrypted cookies." >&2
    export APP_KEY="$(php artisan key:generate --show --no-ansi)"
fi

export SERVER_NAME=":${PORT:-80}"

exec frankenphp run --config /etc/caddy/Caddyfile --adapter caddyfile

