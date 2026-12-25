#!/bin/sh
# Runs each time the server starts: prepares the database, then opens the website.
set -e

export PORT="${PORT:-10000}"
echo "Listen ${PORT}" > /etc/apache2/ports.conf

# Render gives the public address and a random key without Laravel's prefix
export APP_URL="${APP_URL:-$RENDER_EXTERNAL_URL}"
case "$APP_KEY" in
    base64:*) ;;
    *) export APP_KEY="base64:$APP_KEY" ;;
esac

php artisan migrate --force
php artisan db:seed --force
# A wrong Cloudinary key may not hide all pictures: the server then keeps them itself
refused=0
php artisan pictures:check || refused=$?
if [ "$refused" = 2 ]; then
    unset CLOUDINARY_URL
fi
if [ "$SEED_SAMPLE_DATA" = "true" ]; then
    # The website must open even if the pictures cannot be saved right now
    php artisan db:seed --class=SampleCompanySeeder --force || echo "Sample companies: failed"
fi
php artisan config:cache
php artisan view:cache
chown -R www-data:www-data storage bootstrap/cache

exec apache2-foreground
