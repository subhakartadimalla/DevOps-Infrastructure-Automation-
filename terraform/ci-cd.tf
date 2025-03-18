# CodeBuild Role
resource "aws_iam_role" "codebuild" {
  name = "${var.app_name}-codebuild-role-${var.environment}"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action = "sts:AssumeRole"
        Effect = "Allow"
        Principal = {
          Service = "codebuild.amazonaws.com"
        }
      }
    ]
  })
}

# CodeBuild Policy
resource "aws_iam_role_policy" "codebuild" {
  role = aws_iam_role.codebuild.name

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Action = [
          "logs:CreateLogGroup",
          "logs:CreateLogStream",
          "logs:PutLogEvents"
        ]
        Resource = "*"
      },
      {
        Effect = "Allow"
        Action = [
          "ecr:GetAuthorizationToken",
          "ecr:BatchCheckLayerAvailability",
          "ecr:GetDownloadUrlForLayer",
          "ecr:BatchGetImage",
          "ecr:InitiateLayerUpload",
          "ecr:UploadLayerPart",
          "ecr:CompleteLayerUpload",
          "ecr:PutImage"
        ]
        Resource = "*"
      },
      {
        Effect = "Allow"
        Action = [
          "s3:GetObject",
          "s3:GetObjectVersion",
          "s3:PutObject"
        ]
        Resource = "${aws_s3_bucket.artifacts.arn}/*"
      }
    ]
  })
}

# CodePipeline Role
resource "aws_iam_role" "codepipeline" {
  name = "${var.app_name}-codepipeline-role-${var.environment}"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action = "sts:AssumeRole"
        Effect = "Allow"
        Principal = {
          Service = "codepipeline.amazonaws.com"
        }
      }
    ]
  })
}

# CodePipeline Policy
resource "aws_iam_role_policy" "codepipeline" {
  role = aws_iam_role.codepipeline.name

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Action = [
          "s3:GetObject",
          "s3:GetObjectVersion",
          "s3:PutObject",
          "s3:GetBucketVersioning"
        ]
        Resource = [
          aws_s3_bucket.artifacts.arn,
          "${aws_s3_bucket.artifacts.arn}/*"
        ]
      },
      {
        Effect = "Allow"
        Action = [
          "codebuild:BatchGetBuilds",
          "codebuild:StartBuild"
        ]
        Resource = "*"
      },
      {
        Effect = "Allow"
        Action = [
          "ecs:DescribeServices",
          "ecs:DescribeTaskDefinition",
          "ecs:DescribeTasks",
          "ecs:ListTasks",
          "ecs:RegisterTaskDefinition",
          "ecs:UpdateService"
        ]
        Resource = "*"
      },
      {
        Effect = "Allow"
        Action = [
          "iam:PassRole"
        ]
        Resource = aws_iam_role.ecs_task_execution_role.arn
      }
    ]
  })
}

# S3 Bucket for Artifacts
resource "aws_s3_bucket" "artifacts" {
  bucket = "${var.app_name}-artifacts-${var.environment}"
}

resource "aws_s3_bucket_versioning" "artifacts" {
  bucket = aws_s3_bucket.artifacts.id
  
  versioning_configuration {
    status = "Enabled"
  }
}

# Frontend CodeBuild Project
resource "aws_codebuild_project" "frontend" {
  name          = "${var.app_name}-frontend-build-${var.environment}"
  description   = "Build project for the frontend"
  service_role  = aws_iam_role.codebuild.arn
  build_timeout = 10
  
  artifacts {
    type = "CODEPIPELINE"
  }
  
  environment {
    type                        = "LINUX_CONTAINER"
    compute_type                = "BUILD_GENERAL1_SMALL"
    image                       = "aws/codebuild/amazonlinux2-x86_64-standard:3.0"
    privileged_mode             = true
    
    environment_variable {
      name  = "REPOSITORY_URI"
      value = aws_ecr_repository.frontend.repository_url
    }
    
    environment_variable {
      name  = "CONTAINER_NAME"
      value = "${var.app_name}-frontend"
    }
  }
  
  source {
    type      = "CODEPIPELINE"
    buildspec = <<-BUILDSPEC
      version: 0.2
      phases:
        pre_build:
          commands:
            - echo Logging in to Amazon ECR...
            - aws ecr get-login-password --region $AWS_DEFAULT_REGION | docker login --username AWS --password-stdin $REPOSITORY_URI
            - COMMIT_HASH=$(echo $CODEBUILD_RESOLVED_SOURCE_VERSION | cut -c 1-7)
            - IMAGE_TAG=$${COMMIT_HASH:=latest}
        build:
          commands:
            - echo Build started on `date`
            - echo Building the Docker image...
            - docker build -t $REPOSITORY_URI:latest -t $REPOSITORY_URI:$IMAGE_TAG -f ./Dockerfile.frontend .
        post_build:
          commands:
            - echo Build completed on `date`
            - echo Pushing the Docker image...
            - docker push $REPOSITORY_URI:latest
            - docker push $REPOSITORY_URI:$IMAGE_TAG
            - echo Writing image definitions file...
            - aws ecs describe-task-definition --task-definition ${var.app_name}-frontend-${var.environment} --query taskDefinition > taskdef.json
            - jq '.containerDefinitions[0].image = "$REPOSITORY_URI:$IMAGE_TAG"' taskdef.json > taskdef-new.json
            - jq 'del(.taskDefinitionArn, .revision, .status, .requiresAttributes, .compatibilities, .registeredAt, .registeredBy)' taskdef-new.json > taskdef-final.json
      artifacts:
        files:
          - taskdef-final.json
          - appspec.yaml
      BUILDSPEC
  }
}

# Backend CodeBuild Project
resource "aws_codebuild_project" "backend" {
  name          = "${var.app_name}-backend-build-${var.environment}"
  description   = "Build project for the backend"
  service_role  = aws_iam_role.codebuild.arn
  build_timeout = 10
  
  artifacts {
    type = "CODEPIPELINE"
  }
  
  environment {
    type                        = "LINUX_CONTAINER"
    compute_type                = "BUILD_GENERAL1_SMALL"
    image                       = "aws/codebuild/amazonlinux2-x86_64-standard:3.0"
    privileged_mode             = true
    
    environment_variable {
      name  = "REPOSITORY_URI"
      value = aws_ecr_repository.backend.repository_url
    }
    
    environment_variable {
      name  = "CONTAINER_NAME"
      value = "${var.app_name}-backend"
    }
  }
  
  source {
    type      = "CODEPIPELINE"
    buildspec = <<-BUILDSPEC
      version: 0.2
      phases:
        pre_build:
          commands:
            - echo Logging in to Amazon ECR...
            - aws ecr get-login-password --region $AWS_DEFAULT_REGION | docker login --username AWS --password-stdin $REPOSITORY_URI
            - COMMIT_HASH=$(echo $CODEBUILD_RESOLVED_SOURCE_VERSION | cut -c 1-7)
            - IMAGE_TAG=$${COMMIT_HASH:=latest}
        build:
          commands:
            - echo Build started on `date`
            - echo Building the Docker image...
            - docker build -t $REPOSITORY_URI:latest -t $REPOSITORY_URI:$IMAGE_TAG -f ./Dockerfile.backend .
        post_build:
          commands:
            - echo Build completed on `date`
            - echo Pushing the Docker image...
            - docker push $REPOSITORY_URI:latest
            - docker push $REPOSITORY_URI:$IMAGE_TAG
            - echo Writing image definitions file...
            - aws ecs describe-task-definition --task-definition ${var.app_name}-backend-${var.environment} --query taskDefinition > taskdef.json
            - jq '.containerDefinitions[0].image = "$REPOSITORY_URI:$IMAGE_TAG"' taskdef.json > taskdef-new.json
            - jq 'del(.taskDefinitionArn, .revision, .status, .requiresAttributes, .compatibilities, .registeredAt, .registeredBy)' taskdef-new.json > taskdef-final.json
      artifacts:
        files:
          - taskdef-final.json
          - appspec.yaml
      BUILDSPEC
  }
}

# Security Scan CodeBuild Project
resource "aws_codebuild_project" "security_scan" {
  name          = "${var.app_name}-security-scan-${var.environment}"
  description   = "Security scanning for ${var.app_name}"
  build_timeout = "30"
  service_role  = aws_iam_role.codebuild.arn

  artifacts {
    type = "CODEPIPELINE"
  }

  environment {
    compute_type                = "BUILD_GENERAL1_SMALL"
    image                      = "aws/codebuild/standard:5.0"
    type                       = "LINUX_CONTAINER"
    image_pull_credentials_type = "CODEBUILD"
    privileged_mode            = true

    environment_variable {
      name  = "SONAR_HOST_URL"
      value = "http://sonarqube:9000"
    }
  }

  source {
    type      = "CODEPIPELINE"
    buildspec = "buildspec-security.yml"
  }

  logs_config {
    cloudwatch_logs {
      group_name  = "/aws/codebuild/${var.app_name}-security-scan"
      stream_name = "security-scan"
    }
  }

  tags = {
    Environment = var.environment
  }
}

# Frontend CodePipeline
resource "aws_codepipeline" "frontend" {
  name     = "${var.app_name}-frontend-pipeline-${var.environment}"
  role_arn = aws_iam_role.codepipeline.arn
  
  artifact_store {
    location = aws_s3_bucket.artifacts.bucket
    type     = "S3"
  }
  
  stage {
    name = "Source"
    
    action {
      name             = "Source"
      category         = "Source"
      owner            = "AWS"
      provider         = "CodeStarSourceConnection"
      version          = "1"
      output_artifacts = ["source_output"]
      
      configuration = {
        ConnectionArn    = "arn:aws:codestar-connections:${var.aws_region}:${data.aws_caller_identity.current.account_id}:connection/YOUR_CODESTAR_CONNECTION_ID" # Replace with your CodeStar connection ID
        FullRepositoryId = "your-username/blogit" # Replace with your repository name
        BranchName       = "main"
      }
    }
  }
  
  stage {
    name = "Build"
    
    action {
      name             = "BuildAndPushImage"
      category         = "Build"
      owner            = "AWS"
      provider         = "CodeBuild"
      version          = "1"
      input_artifacts  = ["source_output"]
      output_artifacts = ["build_output"]
      
      configuration = {
        ProjectName = aws_codebuild_project.frontend.name
      }
    }
  }
  
  stage {
    name = "SecurityScan"

    action {
      name            = "SonarQubeScan"
      category        = "Build"
      owner           = "AWS"
      provider        = "CodeBuild"
      input_artifacts = ["source_output"]
      version         = "1"

      configuration = {
        ProjectName = aws_codebuild_project.security_scan.name
      }
    }
  }
  
  stage {
    name = "Deploy"
    
    action {
      name            = "DeployToECS"
      category        = "Deploy"
      owner           = "AWS"
      provider        = "ECS"
      version         = "1"
      input_artifacts = ["build_output"]
      
      configuration = {
        ClusterName       = aws_ecs_cluster.blogit_cluster.name
        ServiceName       = aws_ecs_service.frontend.name
        FileName          = "taskdef-final.json"
        DeploymentTimeout = "15"
      }
    }
  }
}

# Backend CodePipeline
resource "aws_codepipeline" "backend" {
  name     = "${var.app_name}-backend-pipeline-${var.environment}"
  role_arn = aws_iam_role.codepipeline.arn
  
  artifact_store {
    location = aws_s3_bucket.artifacts.bucket
    type     = "S3"
  }
  
  stage {
    name = "Source"
    
    action {
      name             = "Source"
      category         = "Source"
      owner            = "AWS"
      provider         = "CodeStarSourceConnection"
      version          = "1"
      output_artifacts = ["source_output"]
      
      configuration = {
        ConnectionArn    = "arn:aws:codestar-connections:${var.aws_region}:${data.aws_caller_identity.current.account_id}:connection/YOUR_CODESTAR_CONNECTION_ID" # Replace with your CodeStar connection ID
        FullRepositoryId = "your-username/blogit" # Replace with your repository name
        BranchName       = "main"
      }
    }
  }
  
  stage {
    name = "Build"
    
    action {
      name             = "BuildAndPushImage"
      category         = "Build"
      owner            = "AWS"
      provider         = "CodeBuild"
      version          = "1"
      input_artifacts  = ["source_output"]
      output_artifacts = ["build_output"]
      
      configuration = {
        ProjectName = aws_codebuild_project.backend.name
      }
    }
  }
  
  stage {
    name = "Deploy"
    
    action {
      name            = "DeployToECS"
      category        = "Deploy"
      owner           = "AWS"
      provider        = "ECS"
      version         = "1"
      input_artifacts = ["build_output"]
      
      configuration = {
        ClusterName       = aws_ecs_cluster.blogit_cluster.name
        ServiceName       = aws_ecs_service.backend.name
        FileName          = "taskdef-final.json"
        DeploymentTimeout = "15"
      }
    }
  }
}

# AWS Caller Identity data source
data "aws_caller_identity" "current" {} 