#!/bin/bash

# Initialize Let's Encrypt SSL certificates
# Based on https://github.com/wmnnd/nginx-certbot

domains=(blogit-app.com www.blogit-app.com api.blogit-app.com)
rsa_key_size=4096
data_path="./nginx/certbot"
email="your-email@example.com" # Change this to your email

# Create required directories
mkdir -p "$data_path/conf/live/blogit-app.com"
mkdir -p "$data_path/conf/live/api.blogit-app.com"
mkdir -p "$data_path/www"

# Create dummy certificates for initial Nginx startup
for domain in "${domains[@]}"; do
  domain_path="$data_path/conf/live/$domain"
  mkdir -p "$domain_path"
  
  openssl req -x509 -nodes -newkey rsa:$rsa_key_size -days 1 \
    -keyout "$domain_path/privkey.pem" \
    -out "$domain_path/fullchain.pem" \
    -subj "/CN=localhost"
done

echo "Dummy certificates created. Starting Nginx..."

# Start Nginx
docker-compose up -d frontend

# Wait for Nginx to start
sleep 5

# Request real certificates
for domain in "${domains[@]}"; do
  echo "Requesting certificate for $domain..."
  
  docker-compose run --rm certbot certonly \
    --webroot \
    --webroot-path=/var/www/certbot \
    --email $email \
    --agree-tos \
    --no-eff-email \
    -d $domain
done

echo "Certificates obtained. Restarting Nginx..."

# Restart Nginx to use the real certificates
docker-compose restart frontend

echo "Done! Your SSL certificates have been installed." 