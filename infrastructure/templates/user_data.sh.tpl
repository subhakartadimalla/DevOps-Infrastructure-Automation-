#!/bin/bash
set -e

# Update system
yum update -y
yum install -y nginx git

# Install Node.js
curl -fsSL https://rpm.nodesource.com/setup_18.x | bash -
yum install -y nodejs

# Configure environment variables
cat > /etc/environment <<EOL
REACT_APP_AWS_REGION=${region}
REACT_APP_PROJECT_NAME=${project_name}
REACT_APP_ENVIRONMENT=${environment}
EOL

# Clone and setup frontend
git clone https://github.com/yourusername/devops-blogit.git /var/www/blog
cd /var/www/blog/frontend/blog-app

# Install dependencies and build
npm ci
npm run build

# Configure Nginx
cat > /etc/nginx/conf.d/blog.conf <<'EOL'
server {
    listen 80;
    server_name _;
    root /var/www/blog/frontend/blog-app/build;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
EOL

# Start services
systemctl enable nginx
systemctl start nginx

# Install PM2 for process management
npm install -g pm2
pm2 startup
pm2 save

# Log completion
echo "Setup completed successfully!" 