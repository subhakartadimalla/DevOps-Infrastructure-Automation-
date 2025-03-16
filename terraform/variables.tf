variable "aws_region" {
  description = "The AWS region to deploy resources"
  type        = string
  default     = "us-east-1"
}

variable "app_name" {
  description = "The name of the application"
  type        = string
  default     = "blogit"
}

variable "environment" {
  description = "The deployment environment (dev, staging, prod)"
  type        = string
  default     = "dev"
}

variable "domain_name" {
  description = "The domain name for the application"
  type        = string
  default     = "blogit-app.com" # Replace with your actual domain
}

variable "frontend_container_port" {
  description = "Port exposed by the frontend container"
  type        = number
  default     = 80
}

variable "backend_container_port" {
  description = "Port exposed by the backend container"
  type        = number
  default     = 5000
}

variable "mongodb_atlas_public_key" {
  description = "MongoDB Atlas public key"
  type        = string
  sensitive   = true
}

variable "mongodb_atlas_private_key" {
  description = "MongoDB Atlas private key"
  type        = string
  sensitive   = true
}

variable "mongodb_atlas_org_id" {
  description = "MongoDB Atlas organization ID"
  type        = string
}

variable "mongodb_atlas_project_name" {
  description = "MongoDB Atlas project name"
  type        = string
  default     = "blogit"
}

variable "mongodb_atlas_database_username" {
  description = "MongoDB Atlas database username"
  type        = string
  default     = "blogit-user"
}

variable "mongodb_atlas_database_password" {
  description = "MongoDB Atlas database password"
  type        = string
  sensitive   = true
}

variable "mongodb_atlas_whitelist_ip" {
  description = "IP addresses to whitelist for MongoDB Atlas access"
  type        = list(string)
  default     = ["0.0.0.0/0"] # Open to all IPs - restrict in production
} 