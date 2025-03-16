# Blogit

A full-stack blogging platform built with React, Node.js, Express, and MongoDB.

## Features

-  User authentication (register, login, profile management)
-  Blog post creation, editing, and deletion
-  Post categorization and filtering
-  Post comments and likes
-  Admin dashboard for user and content management
-  Responsive design for all devices
-  Mock authentication for development without a backend

## Tech Stack

### Frontend

-  React with TypeScript
-  Vite for fast development and building
-  React Router for navigation
-  Shadcn UI components
-  Tailwind CSS for styling
-  Axios for API requests
-  React Query for data fetching and caching

### Backend

-  Node.js with Express
-  TypeScript for type safety
-  MongoDB for database
-  JWT for authentication
-  Mongoose for MongoDB object modeling

## Development Setup

### Prerequisites

-  Node.js (v16+)
-  npm or yarn
-  MongoDB (local or Atlas)

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/yourusername/blogit.git
   cd blogit
   ```

2. Install dependencies:

   ```bash
   # Install frontend dependencies
   npm install

   # Install backend dependencies
   cd server
   npm install
   cd ..
   ```

3. Set up environment variables:

   -  Copy the example environment files:

   ```bash
   # For frontend
   cp .env.example .env

   # For backend
   cp server/.env.example server/.env
   ```

   -  Update the values in the `.env` files with your own configuration

   Frontend `.env` contains:

   ```
   VITE_API_URL=http://localhost:3001
   VITE_APP_NAME=Blogit
   VITE_APP_VERSION=1.0.0
   ```

   Backend `.env` contains:

   ```
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/blogit
   JWT_SECRET=your_jwt_secret_key_here
   JWT_EXPIRE=30d
   CORS_ORIGIN=http://localhost:8081
   ```

4. Start the development servers:

   ```bash
   # Start the backend server
   cd server
   npm run dev

   # In a new terminal, start the frontend server
   cd ..
   npm run dev
   ```

5. Open your browser and navigate to `http://localhost:3000`

## Production Deployment

### MongoDB Atlas Setup

1. Create a MongoDB Atlas account at [https://www.mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new project and cluster
3. Set up database access (create a user with appropriate permissions)
4. Set up network access (whitelist your IP or allow access from anywhere)
5. Get your connection string from the "Connect" button

### Backend Deployment

1. Update the production environment variables:

   ```bash
   # Run the setup script to create production env files
   ./scripts/setup-production.sh

   # Edit the server/.env.production file with your actual values
   ```

2. Deploy to your preferred hosting provider (Heroku, DigitalOcean, AWS, etc.)

   -  For Heroku, you can use the Heroku CLI:

      ```bash
      heroku create blogit-api
      git subtree push --prefix server heroku main
      ```

   -  For a VPS (DigitalOcean, AWS EC2, etc.):

      ```bash
      # Build the backend
      cd server
      npm run build

      # Copy the dist folder, package.json, and .env.production to your server
      # Install dependencies on the server
      npm install --production

      # Start the server with PM2
      pm2 start dist/index.js --name blogit-api
      ```

3. Set up a reverse proxy (Nginx) to serve your API:

   ```nginx
   server {
       listen 80;
       server_name api.yourdomain.com;

       location / {
           proxy_pass http://localhost:5000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

4. Set up SSL with Let's Encrypt:
   ```bash
   sudo certbot --nginx -d api.yourdomain.com
   ```

### Frontend Deployment

1. Update the production environment variables:

   ```bash
   # Edit the .env.production file with your actual values
   ```

2. Build the frontend:

   ```bash
   npm run build
   ```

3. Deploy the `dist` folder to your preferred hosting provider:

   -  For Netlify/Vercel: Connect your GitHub repository and set up automatic deployments
   -  For a VPS: Copy the `dist` folder to your server and serve it with Nginx:

      ```nginx
      server {
          listen 80;
          server_name yourdomain.com;

          root /path/to/dist;
          index index.html;

          location / {
              try_files $uri $uri/ /index.html;
          }
      }
      ```

4. Set up SSL with Let's Encrypt:
   ```bash
   sudo certbot --nginx -d yourdomain.com
   ```

## Scaling for Production

### Database Scaling

-  Set up MongoDB Atlas with appropriate tier based on expected traffic
-  Consider using MongoDB Atlas sharding for horizontal scaling
-  Implement database indexing for frequently queried fields

### Backend Scaling

-  Use a load balancer to distribute traffic across multiple instances
-  Implement caching with Redis for frequently accessed data
-  Use PM2 cluster mode to utilize all CPU cores

### Frontend Scaling

-  Use a CDN to serve static assets
-  Implement code splitting to reduce initial load time
-  Use service workers for offline capabilities

## Monitoring and Maintenance

-  Set up logging with Winston or similar
-  Implement error tracking with Sentry
-  Set up monitoring with Prometheus and Grafana
-  Regularly backup your database
-  Set up CI/CD pipelines for automated testing and deployment

## License

MIT
