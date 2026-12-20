FROM composer:2 AS composer-deps

WORKDIR /app
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-interaction --prefer-dist --optimize-autoloader --no-scripts

FROM node:22-alpine AS frontend-build

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

COPY vite.config.js tailwind.config.js postcss.config.mjs tsconfig.json ./
COPY resources/ ./resources/
COPY --from=composer-deps /app/vendor/tightenco/ziggy ./vendor/tightenco/ziggy
COPY --from=composer-deps /app/vendor/laravel/framework/src/Illuminate/Pagination/resources/views ./vendor/laravel/framework/src/Illuminate/Pagination/resources/views

RUN npx vite build --config vite.config.js

FROM dunglas/frankenphp:1-php8.4-bookworm AS runtime

RUN install-php-extensions pdo_sqlite pdo_pgsql pdo_mysql gd intl zip opcache pcntl

WORKDIR /app
COPY . /app
COPY --from=composer-deps /app/vendor /app/vendor
COPY --from=frontend-build /app/public/build /app/public/build
COPY docker/Caddyfile /etc/caddy/Caddyfile
COPY docker/entrypoint.sh /usr/local/bin/entrypoint.sh

RUN sed -i 's/\r$//' /usr/local/bin/entrypoint.sh /etc/caddy/Caddyfile \
    && chmod +x /usr/local/bin/entrypoint.sh

RUN php artisan package:discover --ansi \
    && touch /app/database/seed.sqlite \
    && APP_ENV=production APP_KEY="base64:AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=" \
       DB_CONNECTION=sqlite DB_DATABASE=/app/database/seed.sqlite \
       CACHE_STORE=array SESSION_DRIVER=cookie LOG_CHANNEL=stderr \
       php artisan migrate --force \
    && APP_ENV=production APP_KEY="base64:AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=" \
       DB_CONNECTION=sqlite DB_DATABASE=/app/database/seed.sqlite \
       CACHE_STORE=array SESSION_DRIVER=cookie LOG_CHANNEL=stderr \
       php artisan db:seed --force \
    && rm -rf /app/public/uploads \
    && ln -s /tmp/uploads /app/public/uploads

ENV APP_NAME="PT Agung Wijaya Nitya" \
    APP_ENV=production \
    APP_DEBUG=false \
    LOG_CHANNEL=stderr \
    DB_CONNECTION=sqlite \
    DB_DATABASE=/tmp/database.sqlite \
    SESSION_DRIVER=cookie \
    CACHE_STORE=array \
    QUEUE_CONNECTION=sync \
    APP_STORAGE_PATH=/tmp/storage \
    APP_CONFIG_CACHE=/tmp/bootstrap/cache/config.php \
    APP_EVENTS_CACHE=/tmp/bootstrap/cache/events.php \
    APP_PACKAGES_CACHE=/tmp/bootstrap/cache/packages.php \
    APP_ROUTES_CACHE=/tmp/bootstrap/cache/routes.php \
    APP_SERVICES_CACHE=/tmp/bootstrap/cache/services.php \
    VIEW_COMPILED_PATH=/tmp/storage/framework/views \
    XDG_CONFIG_HOME=/tmp/caddy/config \
    XDG_DATA_HOME=/tmp/caddy/data

EXPOSE 80
ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]

