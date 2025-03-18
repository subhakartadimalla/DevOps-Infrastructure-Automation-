# Blogit - Modern Blog Platform

A full-stack blog platform built with React, Node.js, and modern DevOps practices.

## Features

-  User authentication and authorization
-  Blog post creation and management
-  Admin dashboard
-  Real-time updates
-  Image upload support
-  Responsive design
-  Security scanning and monitoring

## Technology Stack

### Frontend

-  React with TypeScript
-  Vite for build tooling
-  shadcn/ui for components
-  TanStack Query for data fetching

### Backend

-  Node.js with Express
-  TypeScript
-  MongoDB for database
-  JWT for authentication

### DevOps & Infrastructure

-  AWS (ECS, ALB, Route53)
-  Terraform for infrastructure
-  Docker for containerization
-  GitHub Actions for CI/CD
-  Prometheus & Grafana for monitoring
-  SonarQube, OWASP ZAP, and Trivy for security

## Getting Started

### Prerequisites

-  Node.js 20.x
-  Docker and Docker Compose
-  AWS CLI (for deployment)
-  Terraform (for infrastructure)

### Local Development

1. Clone the repository:

```bash
git clone https://github.com/yourusername/blogit.git
cd blogit
```

2. Install dependencies:

```bash
# Frontend dependencies
npm install

# Backend dependencies
cd server
npm install
cd ..
```

3. Set up environment variables:

```bash
cp .env.example .env
cp server/.env.example server/.env
```

4. Start development environment:

```bash
# Start MongoDB
docker-compose -f docker-compose.dev.yml up -d

# Start backend
cd server
npm run dev

# Start frontend (in a new terminal)
cd ..
npm run dev
```

### Production Deployment

1. Set up infrastructure:

```bash
cd terraform
terraform init
terraform plan
terraform apply
```

2. Configure environment variables:

```bash
cp .env.example .env.production
cp server/.env.example server/.env.production
```

3. Deploy the application:

```bash
./scripts/deploy.sh production
```

4. Set up SSL certificates:

```bash
./scripts/init-letsencrypt.sh
```

### Security Scanning

Run security scans:

```bash
# Start security services
docker-compose -f docker-compose.yml up sonarqube zap trivy

# Run SonarQube scan
npm run sonar

# View security reports in ./security-reports
```

### Monitoring

Access monitoring dashboards:

-  Grafana: http://localhost:3000
-  Prometheus: http://localhost:9090
-  SonarQube: http://localhost:9000

## Project Structure

```
blogit/
├── src/                  # Frontend source code
├── server/              # Backend source code
├── terraform/           # Infrastructure as Code
├── monitoring/          # Monitoring configuration
├── nginx/              # Nginx configuration
├── scripts/            # Utility scripts
└── security-reports/   # Security scan reports
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
