# MongoDB Atlas Provider
terraform {
  required_providers {
    mongodbatlas = {
      source  = "mongodb/mongodbatlas"
      version = "~> 1.12"
    }
  }
}

provider "mongodbatlas" {
  public_key  = var.mongodb_atlas_public_key
  private_key = var.mongodb_atlas_private_key
}

# MongoDB Atlas Project
resource "mongodbatlas_project" "blogit" {
  name   = var.mongodb_atlas_project_name
  org_id = var.mongodb_atlas_org_id
}

# MongoDB Atlas Cluster
resource "mongodbatlas_cluster" "blogit" {
  project_id = mongodbatlas_project.blogit.id
  name       = "${var.app_name}-${var.environment}"

  # Free tier
  provider_name               = "TENANT"
  backing_provider_name       = "AWS"
  provider_region_name        = "US_EAST_1"
  provider_instance_size_name = "M0"

  # For production, you would want to use a paid tier with more resources
  # provider_name               = "AWS"
  # provider_region_name        = "US_EAST_1"
  # provider_instance_size_name = "M10"
  # disk_size_gb                = 40
}

# Create MongoDB Database User
resource "mongodbatlas_database_user" "user" {
  username           = var.mongodb_atlas_database_username
  password           = var.mongodb_atlas_database_password
  project_id         = mongodbatlas_project.blogit.id
  auth_database_name = "admin"

  roles {
    role_name     = "readWrite"
    database_name = "blog"
  }

  scopes {
    name = mongodbatlas_cluster.blogit.name
    type = "CLUSTER"
  }
}

# Project IP Whitelist
resource "mongodbatlas_project_ip_access_list" "ip" {
  count      = length(var.mongodb_atlas_whitelist_ip)
  project_id = mongodbatlas_project.blogit.id
  cidr_block = var.mongodb_atlas_whitelist_ip[count.index]
  comment    = "CIDR block for ${var.app_name} application"
} 