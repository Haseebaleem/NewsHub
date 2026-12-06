# NewsHub API: Laravel 11 on FrankenPHP (PHP 8.3), one container.
FROM dunglas/frankenphp:1-php8.3

RUN install-php-extensions pdo_pgsql intl zip opcache pcntl

# The image grants frankenphp cap_net_bind_service (ports < 1024). Hosts that run
# containers with no-new-privileges (Render) refuse to exec it; we listen on a
# high port, so drop the capability.
RUN apt-get update && apt-get install -y --no-install-recommends libcap2-bin \
 && setcap -r /usr/local/bin/frankenphp \
 && apt-get purge -y libcap2-bin && rm -rf /var/lib/apt/lists/*

ENV APP_ENV=production \
    APP_DEBUG=false \
    LOG_CHANNEL=stderr \
    SERVER_NAME=":${PORT:-8080}" \
    COMPOSER_ALLOW_SUPERUSER=1

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /app

# Dependencies first, so code edits reuse this layer.
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --no-interaction --prefer-dist

COPY . .
RUN composer dump-autoload --optimize --no-dev \
 && mkdir -p storage/framework/cache storage/framework/sessions storage/framework/views storage/logs bootstrap/cache \
 && chown -R www-data:www-data storage bootstrap/cache \
 && cp docker/php.ini "$PHP_INI_DIR/conf.d/zz-app.ini"

COPY docker/start.sh /usr/local/bin/start
RUN chmod +x /usr/local/bin/start

EXPOSE 8080
CMD ["start"]
