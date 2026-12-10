#!/bin/sh
set -eu
case "$API_BASE_URL" in
  http://*|https://*) ;;
  *) echo "API_BASE_URL debe comenzar con http:// o https://" >&2; exit 1 ;;
esac
envsubst '${API_BASE_URL}' < /opt/practia/config.json.template > /usr/share/nginx/html/config.json
