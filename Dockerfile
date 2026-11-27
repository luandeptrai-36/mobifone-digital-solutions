# ============================================================================
# Docker image — Cổng Giải pháp Số MobiFone
#
# Image chứa Apache + PHP 8.2 + toàn bộ web (frontend build sẵn + backend PHP).
# Chạy ở đâu cũng giống nhau: chỉ cần Docker, không cần cài Apache/PHP trên máy chủ.
#
# Cách build (build frontend TRƯỚC, image không build frontend):
#   npm run build
#   docker build -t mobifone-web .
#
# Chạy thử nhanh (chỉ web, DB ở nơi khác):
#   docker run --rm -p 8080:80 \
#     -e DB_HOST=<ip-db> -e DB_PORT=3306 \
#     -e DB_USER=aws_app -e DB_PASS=<mat-khau> \
#     mobifone-web
#
# Chạy trọn bộ web + DB: xem docker-compose.yml
# ============================================================================

FROM php:8.2-apache

# PHP extension: pdo_mysql (kết nối DB) + mbstring (chuỗi tiếng Việt)
# — mbstring từng bị thiếu khi deploy tay, gây lỗi 500 (đã rút kinh nghiệm)
# libonig-dev: thư viện cần để biên dịch mbstring
RUN apt-get update && \
    apt-get install -y --no-install-recommends libonig-dev && \
    rm -rf /var/lib/apt/lists/* && \
    docker-php-ext-install pdo_mysql mbstring

# Bật mod_rewrite cho SPA (React Router)
RUN a2enmod rewrite

# ---------- Code ----------
# Frontend: build sẵn bằng `npm run build` (thư mục dist/)
COPY dist/ /var/www/html/

# Backend PHP: api/ (auth) + database/ (api + config)
COPY api/ /var/www/html/api/
COPY database/ /var/www/html/database/

# Phân quyền cho Apache (user www-data trong container)
RUN chown -R www-data:www-data /var/www/html

EXPOSE 80
