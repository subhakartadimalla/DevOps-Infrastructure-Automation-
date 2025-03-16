# The backend configuration is defined in main.tf
# This file provides additional documentation and can be used for 
# overriding the backend with local state during initial setup

# To initialize with local state first (to create the S3 bucket):
# terraform init -backend=false
# terraform apply -target=aws_s3_bucket.terraform_state -target=aws_dynamodb_table.terraform_locks
# terraform init

# To use the S3 backend, uncomment the following block and comment it in main.tf

# terraform {
#   backend "s3" {
#     bucket         = "blogit-terraform-state"
#     key            = "terraform/state/blogit"
#     region         = "us-east-1"
#     encrypt        = true
#     dynamodb_table = "blogit-terraform-locks"
#   }
# } 