#!/bin/sh
# Container start: migrate, seed the demo user (idempotent), cache config, serve.
set -e
php artisan migrate --force
php artisan db:seed --force
php artisan config:cache
php artisan route:cache
php artisan event:cache
exec frankenphp php-server --root public --listen ":${PORT:-8080}"
