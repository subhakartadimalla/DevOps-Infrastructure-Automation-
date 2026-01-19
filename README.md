<div align="center">

# 🚀 Blogit - Enterprise-Grade DevOps Infrastructure

[![AWS](https://img.shields.io/badge/AWS-FF9900?style=for-the-badge&logo=amazon-aws&logoColor=white)](https://aws.amazon.com/)
[![Terraform](https://img.shields.io/badge/Terraform-7B42BC?style=for-the-badge&logo=terraform&logoColor=white)](https://www.terraform.io/)
[![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)

**A production-ready, full-stack blog platform with automated CI/CD, infrastructure as code, security scanning, and comprehensive monitoring.**

[Features](#-features) • [Architecture](#-architecture) • [Quick Start](#-quick-start) • [Infrastructure](#-infrastructure) • [CI/CD](#-cicd-pipeline) • [Security](#-security) • [Monitoring](#-monitoring)

---

</div>

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Architecture](#-architecture)
- [Technology Stack](#-technology-stack)
- [Quick Start](#-quick-start)
- [Infrastructure](#-infrastructure)
- [CI/CD Pipeline](#-cicd-pipeline)
- [Security](#-security)
- [Monitoring](#-monitoring)
- [Project Structure](#-project-structure)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🎯 Overview

**Blogit** is a modern, scalable blog platform that demonstrates enterprise-level DevOps practices. Built with React and Node.js, it features automated deployments, infrastructure as code, comprehensive security scanning, and real-time monitoring.

### Key Highlights

✨ **Production-Ready** - Fully containerized with Docker and deployed on AWS ECS Fargate  
🔒 **Secure by Default** - Integrated security scanning with SonarQube, OWASP ZAP, and Trivy  
🚀 **Automated CI/CD** - Complete pipeline with GitHub Actions and AWS CodePipeline  
📊 **Observability** - Prometheus, Grafana, and CloudWatch integration  
🏗️ **Infrastructure as Code** - Complete Terraform configuration for AWS resources  
🌐 **Highly Available** - Multi-AZ deployment with Application Load Balancer  

---

## ✨ Features

### Application Features
- 🔐 **User Authentication & Authorization** - JWT-based secure authentication
- ✍️ **Blog Post Management** - Create, edit, delete, and manage blog posts
- 👑 **Admin Dashboard** - Comprehensive admin interface with analytics
- 🎨 **Modern UI** - Built with shadcn/ui components and Tailwind CSS
- 📱 **Responsive Design** - Mobile-first, works seamlessly on all devices
- 🔍 **Category Filtering** - Organize and filter posts by categories
- 📸 **Image Upload Support** - Upload and manage images for blog posts

### DevOps Features
- 🏗️ **Infrastructure as Code** - Complete Terraform configuration
- 🐳 **Containerization** - Dockerized frontend and backend services
- 🔄 **Automated Deployments** - CI/CD pipelines with GitHub Actions
- 🔒 **Security Scanning** - Automated security vulnerability detection
- 📈 **Monitoring & Alerting** - Real-time metrics and alerting
- 🔐 **SSL/TLS** - Automated certificate management with Let's Encrypt
- 📊 **Log Aggregation** - Centralized logging with CloudWatch

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Internet Users                          │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
                    ┌────────────────┐
                    │  Route53 DNS    │
                    └────────┬───────┘
                             │
                             ▼
                    ┌────────────────┐
                    │  CloudFront    │
                    │  (Optional)    │
                    └────────┬───────┘
                             │
                             ▼
        ┌───────────────────────────────────────────┐
        │      Application Load Balancer (ALB)       │
        │         HTTPS (ACM Certificate)           │
        └───────┬───────────────────────┬───────────┘
                │                       │
                ▼                       ▼
    ┌───────────────────┐   ┌───────────────────┐
    │   ECS Fargate     │   │   ECS Fargate     │
    │   Frontend        │   │   Backend API     │
    │   (React/Vite)    │   │   (Node/Express)  │
    └───────────────────┘   └─────────┬─────────┘
                                       │
                                       ▼
                            ┌───────────────────┐
                            │   MongoDB Atlas   │
                            │   (Managed DB)    │
                            └───────────────────┘

        ┌───────────────────────────────────────────┐
        │         CI/CD Pipeline                     │
        │  GitHub → CodePipeline → ECR → ECS        │
        └───────────────────────────────────────────┘

        ┌───────────────────────────────────────────┐
        │         Monitoring & Logging              │
        │  CloudWatch │ Prometheus │ Grafana        │
        └───────────────────────────────────────────┘
```

### Infrastructure Components

- **VPC** - Isolated network environment with public/private subnets
- **ECS Fargate** - Serverless container orchestration
- **Application Load Balancer** - High availability and SSL termination
- **Route53** - DNS management and domain routing
- **ACM** - SSL/TLS certificate management
- **CloudWatch** - Logging, metrics, and alerting
- **ECR** - Container image registry
- **CodePipeline** - Automated CI/CD workflows

---

## 🛠️ Technology Stack

### Frontend
- **React 18** - Modern UI library
- **TypeScript** - Type-safe development
- **Vite** - Lightning-fast build tool
- **shadcn/ui** - Beautiful component library
- **Tailwind CSS** - Utility-first CSS framework
- **TanStack Query** - Powerful data synchronization
- **React Router** - Client-side routing

### Backend
- **Node.js** - JavaScript runtime
- **Express** - Web application framework
- **TypeScript** - Type-safe backend code
- **MongoDB** - NoSQL database
- **JWT** - Authentication tokens
- **Mongoose** - MongoDB object modeling

### DevOps & Infrastructure
- **AWS Services**
  - ECS Fargate (Container orchestration)
  - Application Load Balancer (Load balancing)
  - Route53 (DNS)
  - ACM (SSL certificates)
  - CloudWatch (Monitoring)
  - ECR (Container registry)
  - CodePipeline (CI/CD)
  - VPC (Networking)
- **Terraform** - Infrastructure as Code
- **Docker** - Containerization
- **GitHub Actions** - CI/CD automation
- **Prometheus** - Metrics collection
- **Grafana** - Visualization dashboards
- **SonarQube** - Code quality analysis
- **OWASP ZAP** - Security testing
- **Trivy** - Container security scanning

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 20.x or higher
- **Docker** and Docker Compose
- **AWS CLI** configured with appropriate permissions
- **Terraform** 1.0.0 or higher
- **Git** for version control

### Local Development Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/subhakartadimalla/DevOps-Infrastructure-Automation-.git
   cd blogit-devops
   ```

2. **Install dependencies**
   ```bash
   # Install frontend dependencies
   npm install
   
   # Install backend dependencies
   cd server
   npm install
   cd ..
   ```

3. **Set up environment variables**
   ```bash
   # Create .env files (see .env.example for reference)
   cp .env.example .env
   cp server/.env.example server/.env
   ```

4. **Start development environment**
   ```bash
   # Start MongoDB with Docker Compose
   docker-compose -f docker-compose.dev.yml up -d
   
   # Start backend server (in one terminal)
   cd server
   npm run dev
   
   # Start frontend (in another terminal)
   npm run dev
   ```

5. **Access the application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:3000

---

## 🏗️ Infrastructure

### Terraform Configuration

The infrastructure is defined using Terraform in the `terraform/` directory.

#### Key Infrastructure Files

- `main.tf` - Main configuration and providers
- `vpc.tf` - VPC, subnets, and networking
- `ecs.tf` - ECS cluster and service definitions
- `load_balancer.tf` - Application Load Balancer configuration
- `dns.tf` - Route53 DNS configuration
- `mongodb.tf` - MongoDB Atlas setup
- `monitoring.tf` - CloudWatch dashboards and alarms
- `ci-cd.tf` - CodePipeline and CodeBuild configuration
- `variables.tf` - Input variables
- `outputs.tf` - Output values

### Deploying Infrastructure

1. **Navigate to terraform directory**
   ```bash
   cd terraform
   ```

2. **Initialize Terraform**
   ```bash
   terraform init
   ```

3. **Review the execution plan**
   ```bash
   terraform plan
   ```

4. **Apply the configuration**
   ```bash
   terraform apply
   ```

> **Note**: Make sure to create a `terraform.tfvars` file with your specific configuration values. See `terraform/README.md` for detailed instructions.

### Infrastructure Features

- ✅ Multi-AZ deployment for high availability
- ✅ Auto-scaling based on CPU/memory metrics
- ✅ SSL/TLS encryption with ACM certificates
- ✅ Security groups with least-privilege access
- ✅ CloudWatch logging and monitoring
- ✅ Automated backups and disaster recovery

---

## 🔄 CI/CD Pipeline

### GitHub Actions Workflow

The project includes automated CI/CD pipelines:

- **Build & Test** - Automated testing on every push
- **Security Scanning** - Vulnerability detection
- **Docker Build** - Container image creation
- **Deployment** - Automated deployment to AWS

### AWS CodePipeline

- **Source Stage** - GitHub integration
- **Build Stage** - CodeBuild with Docker
- **Deploy Stage** - ECS service updates

### Pipeline Features

- ✅ Automated testing before deployment
- ✅ Security scanning in the pipeline
- ✅ Blue-green deployments
- ✅ Rollback capabilities
- ✅ Deployment notifications

---

## 🔒 Security

### Security Scanning Tools

- **SonarQube** - Code quality and security analysis
- **OWASP ZAP** - Dynamic application security testing
- **Trivy** - Container image vulnerability scanning
- **npm audit** - Dependency vulnerability checks

### Security Features

- 🔐 **JWT Authentication** - Secure token-based auth
- 🔒 **HTTPS Everywhere** - SSL/TLS encryption
- 🛡️ **Security Groups** - Network-level access control
- 🔍 **Input Validation** - Protection against injection attacks
- 📝 **Audit Logging** - Comprehensive security logs
- 🔐 **Secret Management** - Environment-based secrets

### Running Security Scans

```bash
# Start security services
docker-compose up sonarqube zap trivy

# Run SonarQube scan
npm run sonar

# View security reports
ls security-reports/
```

---

## 📊 Monitoring

### Monitoring Stack

- **Prometheus** - Metrics collection and storage
- **Grafana** - Visualization and dashboards
- **CloudWatch** - AWS-native monitoring and logging

### Accessing Dashboards

- **Grafana**: http://localhost:3000 (default credentials: admin/admin)
- **Prometheus**: http://localhost:9090
- **CloudWatch**: AWS Console → CloudWatch

### Key Metrics Monitored

- Application performance (response times, throughput)
- Infrastructure health (CPU, memory, network)
- Error rates and exceptions
- User activity and engagement
- Database performance

---

## 📁 Project Structure

```
blogit-devops/
├── src/                      # Frontend React application
│   ├── components/          # React components
│   ├── pages/              # Page components
│   ├── contexts/           # React contexts
│   └── lib/                # Utility functions
├── server/                  # Backend Node.js API
│   ├── src/
│   │   ├── controllers/    # Request handlers
│   │   ├── models/         # Database models
│   │   ├── routes/         # API routes
│   │   ├── middleware/     # Express middleware
│   │   └── utils/          # Utility functions
│   └── package.json
├── terraform/               # Infrastructure as Code
│   ├── main.tf             # Main configuration
│   ├── ecs.tf              # ECS resources
│   ├── load_balancer.tf    # ALB configuration
│   ├── dns.tf              # Route53 setup
│   ├── mongodb.tf          # MongoDB Atlas
│   ├── monitoring.tf       # CloudWatch
│   └── ci-cd.tf            # CI/CD pipeline
├── monitoring/             # Monitoring configuration
│   ├── prometheus/         # Prometheus config
│   └── grafana/            # Grafana dashboards
├── nginx/                  # Nginx configuration
├── scripts/                # Deployment scripts
├── docker-compose.yml      # Production Docker setup
├── docker-compose.dev.yml  # Development Docker setup
└── README.md               # This file
```

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. **Fork the repository**
2. **Create a feature branch** (`git checkout -b feature/amazing-feature`)
3. **Commit your changes** (`git commit -m 'Add some amazing feature'`)
4. **Push to the branch** (`git push origin feature/amazing-feature`)
5. **Open a Pull Request**

### Development Guidelines

- Follow TypeScript best practices
- Write meaningful commit messages
- Add tests for new features
- Update documentation as needed
- Ensure all security scans pass

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🔗 Links

- **Repository**: [GitHub](https://github.com/subhakartadimalla/DevOps-Infrastructure-Automation-)
- **Documentation**: See `terraform/README.md` for infrastructure details
- **Issues**: [GitHub Issues](https://github.com/subhakartadimalla/DevOps-Infrastructure-Automation-/issues)

---

<div align="center">

**Built with ❤️ using modern DevOps practices**

⭐ **Star this repo if you find it helpful!** ⭐

[⬆ Back to Top](#-blogit---enterprise-grade-devops-infrastructure)

</div>
