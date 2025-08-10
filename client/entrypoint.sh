#!/bin/sh
set -e

ENV_FILE="/usr/share/nginx/html/assets/env.js"

echo "(function (window) { window.__env = window.__env || {};" > $ENV_FILE

# Loop through all environment variables
env | while IFS='=' read -r key value
do
  echo "window.__env['$key'] = \"$value\";" >> $ENV_FILE
done

echo "})(this);" >> $ENV_FILE

exec "$@" 