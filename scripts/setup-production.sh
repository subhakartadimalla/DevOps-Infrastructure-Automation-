#!/bin/bash

# Blogit Production Setup Script
echo "Blogit Production Setup"
echo "======================="
echo

# Create production .env files
echo "Creating production environment files..."

# Backend .env
cat > server/.env.production << EOL
# Server Configuration
PORT=5000
NODE_ENV=production

# MongoDB Atlas Connection
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/blogit?retryWrites=true&w=majority

# JWT Configuration
JWT_SECRET=$(openssl rand -hex 32)
JWT_EXPIRE=30d

# CORS Configuration
CORS_ORIGIN=https://yourdomain.com
EOL

# Frontend .env
cat > .env.production << EOL
# API Configuration
VITE_API_URL=https://api.yourdomain.com
VITE_APP_NAME=Blogit
VITE_APP_VERSION=1.0.0
EOL

echo "Environment files created. Please update them with your actual values."
echo

# Build the application
echo "Building the application..."
echo "1. Building the frontend..."
npm run build

echo "2. Building the backend..."
cd server && npm run build
cd ..

echo
echo "Setup complete! Next steps:"
echo "1. Update the .env.production files with your actual values"
echo "2. Deploy the application to your production server"
echo "3. Set up a reverse proxy (like Nginx) to serve your application"
echo "4. Set up SSL certificates for secure HTTPS connections"
echo
echo "For MongoDB Atlas setup, follow the instructions in the README.md file." 