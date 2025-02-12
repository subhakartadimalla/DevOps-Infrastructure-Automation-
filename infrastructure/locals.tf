locals {
  tags = {
    Environment = var.environment
    Project     = var.project_name
    ManagedBy   = "terraform"
  }

  common_name = "${var.project_name}-${var.environment}"

  s3_bucket_name = "${var.project_name}-${var.environment}-media"
  
  lambda_functions = {
    get_posts = {
      name        = "${local.common_name}-get-posts"
      handler     = "functions/getPosts/index.handler"
      memory_size = 128
      timeout     = 30
    }
    create_post = {
      name        = "${local.common_name}-create-post"
      handler     = "functions/createPost/index.handler"
      memory_size = 128
      timeout     = 30
    }
    update_post = {
      name        = "${local.common_name}-update-post"
      handler     = "functions/updatePost/index.handler"
      memory_size = 128
      timeout     = 30
    }
    delete_post = {
      name        = "${local.common_name}-delete-post"
      handler     = "functions/deletePost/index.handler"
      memory_size = 128
      timeout     = 30
    }
  }
} 