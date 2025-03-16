#!/bin/bash

# Blogit Deployment Script
echo "Blogit Deployment"
echo "================="
echo

# Check if running in production mode
if [ "$1" != "production" ]; then
  echo "Usage: ./deploy.sh production"
  echo "This script is intended for production deployment only."
  exit 1
fi

# Build the application
echo "Building the application for production..."

# Frontend build
echo "1. Building the frontend..."
npm run build

# Backend build
echo "2. Building the backend..."
cd server && npm run build
cd ..

# Docker deployment
echo "3. Deploying with Docker..."
docker-compose down
docker-compose build
docker-compose up -d

echo
echo "Deployment complete! Your application is now running in production mode."
echo
echo "Frontend: https://blogit-app.com"
echo "API: https://api.blogit-app.com"
echo
echo "To monitor the logs, run: docker-compose logs -f" 