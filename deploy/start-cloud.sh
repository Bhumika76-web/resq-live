#!/bin/sh
set -eu

export PUBLIC_PORT="${PORT:-10000}"

envsubst '${PUBLIC_PORT}' < /app/nginx.conf.template > /app/nginx.conf

nginx -t -c /app/nginx.conf
nginx -c /app/nginx.conf

if [ -n "${RENDER_EXTERNAL_URL:-}" ]; then
    export APP_WEBSOCKET_ALLOWED_ORIGIN="$RENDER_EXTERNAL_URL"
fi

export PORT=8080

exec java \
    -Xms64m \
    -Xmx256m \
    -XX:+UseSerialGC \
    -XX:MaxMetaspaceSize=160m \
    -Dserver.tomcat.threads.max=30 \
    -jar /app/app.jar
