# Blogit Infrastructure

This directory contains the Terraform configuration for deploying the Blogit application on AWS.

## Architecture

The application is deployed as a containerized application using AWS Elastic Container Service (ECS) with Fargate. It consists of:

-  Frontend React.js application (Vite, TypeScript, shadcn/ui)
-  Backend Node.js API (Express, TypeScript)
-  MongoDB Atlas database
-  AWS infrastructure including VPC, ALB, ECS, Route53, CloudWatch, and more

## Prerequisites

-  [Terraform](https://www.terraform.io/downloads.html) (v1.0.0+)
-  [AWS CLI](https://aws.amazon.com/cli/) configured with appropriate permissions
-  [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) account
-  A registered domain name (for the Route53 and ACM configuration)

## Configuration

1. Create a `terraform.tfvars` file in this directory with the following variables:

```hcl
aws_region                     = "us-east-1"  # or your preferred region
domain_name                    = "yourdomain.com"
mongodb_atlas_public_key       = "your-atlas-public-key"
mongodb_atlas_private_key      = "your-atlas-private-key"
mongodb_atlas_org_id           = "your-atlas-org-id"
mongodb_atlas_project_name     = "blogit"
mongodb_atlas_database_username = "blogit-user"
mongodb_atlas_database_password = "secure-password"
```

2. Update the CodePipeline configuration in `ci-cd.tf` with your GitHub repository details:

```hcl
ConnectionArn    = "arn:aws:codestar-connections:${var.aws_region}:${data.aws_caller_identity.current.account_id}:connection/YOUR_CODESTAR_CONNECTION_ID"
FullRepositoryId = "your-username/blogit"
```

## Deployment

### Initial Setup (Bootstrap)

The first time you need to:

1. Initialize Terraform without the backend:

```bash
terraform init -backend=false
```

2. Create the S3 bucket and DynamoDB table for remote state:

```bash
terraform apply -target=aws_s3_bucket.terraform_state -target=aws_dynamodb_table.terraform_locks
```

3. Re-initialize Terraform with the backend:

```bash
terraform init
```

### Regular Deployment

After the initial setup, you can deploy the infrastructure with:

```bash
terraform plan -out=tfplan   # Review the plan
terraform apply tfplan       # Apply the changes
```

## Infrastructure Components

-  **Networking**: VPC, subnets, internet gateway, route tables
-  **Compute**: ECS Fargate cluster for frontend and backend services
-  **DNS & SSL**: Route53 for DNS management, ACM for SSL certificates
-  **CI/CD**: CodeBuild, CodePipeline for automated deployments
-  **Monitoring**: CloudWatch dashboards, alarms, and log groups
-  **Security**: Security groups, IAM roles with least privilege

## Clean Up

To destroy all resources:

```bash
terraform destroy
```

**Note**: This will not delete the MongoDB Atlas resources, as they are managed separately and require manual deletion.

## Maintenance

-  Regularly update the AWS provider and MongoDB Atlas provider versions
-  Monitor CloudWatch metrics and alarms
-  Check the CodePipeline status for CI/CD issues
