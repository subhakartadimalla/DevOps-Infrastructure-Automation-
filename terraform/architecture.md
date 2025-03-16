# Blogit Architecture Diagram

The following Mermaid diagram illustrates the architecture of the Blogit application and its infrastructure:

## Architecture Overview

This architecture implements a modern, containerized, highly available, and scalable deployment for the Blogit application with the following key components:

1. **Frontend Application**:

   -  React.js application with TypeScript and Vite
   -  Deployed on AWS ECS Fargate
   -  Load balanced across multiple availability zones
   -  HTTPS secured with ACM certificates

2. **Backend API**:

   -  Node.js/Express API with TypeScript
   -  Deployed on AWS ECS Fargate
   -  Load balanced across multiple availability zones
   -  HTTPS secured with ACM certificates

3. **Database**:

   -  MongoDB Atlas managed database service
   -  Secure connection from application

4. **Networking & Security**:

   -  Public and private subnets across multiple availability zones
   -  Security groups restricting access
   -  HTTPS everywhere

5. **CI/CD**:

   -  Automated build and deployment pipelines
   -  Container image management with ECR
   -  Source control integration (GitHub)

6. **Monitoring & Logging**:
   -  Centralized logging with CloudWatch Logs
   -  Performance metrics in CloudWatch
   -  Automated alerts for critical issues
