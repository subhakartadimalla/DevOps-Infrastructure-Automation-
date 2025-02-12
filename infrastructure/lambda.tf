# Lambda functions
resource "aws_lambda_function" "functions" {
  for_each = local.lambda_functions

  filename         = data.archive_file.lambda_zip.output_path
  source_code_hash = data.archive_file.lambda_zip.output_base64sha256
  function_name    = each.value.name
  role            = aws_iam_role.lambda_role.arn
  handler         = each.value.handler
  runtime         = "nodejs18.x"

  memory_size = each.value.memory_size
  timeout     = each.value.timeout

  environment {
    variables = {
      DYNAMODB_TABLE = aws_dynamodb_table.blog_table.name
      ENVIRONMENT    = var.environment
    }
  }

  tags = local.tags
}

# Lambda deployment package
data "archive_file" "lambda_zip" {
  type        = "zip"
  source_dir  = "${path.module}/../backend"
  output_path = "${path.module}/lambda.zip"
}

# API Gateway REST API
resource "aws_api_gateway_rest_api" "blog_api" {
  name        = "${local.common_name}-api"
  description = "Blog API Gateway"

  endpoint_configuration {
    types = ["REGIONAL"]
  }

  tags = local.tags
}

# API Gateway resources
resource "aws_api_gateway_resource" "posts" {
  rest_api_id = aws_api_gateway_rest_api.blog_api.id
  parent_id   = aws_api_gateway_rest_api.blog_api.root_resource_id
  path_part   = "posts"
}

resource "aws_api_gateway_resource" "post" {
  rest_api_id = aws_api_gateway_rest_api.blog_api.id
  parent_id   = aws_api_gateway_resource.posts.id
  path_part   = "{postId}"
}

# API Gateway methods
resource "aws_api_gateway_method" "get_posts" {
  rest_api_id   = aws_api_gateway_rest_api.blog_api.id
  resource_id   = aws_api_gateway_resource.posts.id
  http_method   = "GET"
  authorization = "COGNITO_USER_POOLS"
  authorizer_id = aws_api_gateway_authorizer.cognito.id
}

resource "aws_api_gateway_integration" "get_posts" {
  rest_api_id = aws_api_gateway_rest_api.blog_api.id
  resource_id = aws_api_gateway_resource.posts.id
  http_method = aws_api_gateway_method.get_posts.http_method
  type        = "AWS_PROXY"
  uri         = aws_lambda_function.functions["get_posts"].invoke_arn

  integration_http_method = "POST"
}

resource "aws_api_gateway_method" "create_post" {
  rest_api_id   = aws_api_gateway_rest_api.blog_api.id
  resource_id   = aws_api_gateway_resource.posts.id
  http_method   = "POST"
  authorization = "COGNITO_USER_POOLS"
  authorizer_id = aws_api_gateway_authorizer.cognito.id
}

resource "aws_api_gateway_integration" "create_post" {
  rest_api_id = aws_api_gateway_rest_api.blog_api.id
  resource_id = aws_api_gateway_resource.posts.id
  http_method = aws_api_gateway_method.create_post.http_method
  type        = "AWS_PROXY"
  uri         = aws_lambda_function.functions["create_post"].invoke_arn

  integration_http_method = "POST"
}

resource "aws_api_gateway_method" "update_post" {
  rest_api_id   = aws_api_gateway_rest_api.blog_api.id
  resource_id   = aws_api_gateway_resource.post.id
  http_method   = "PUT"
  authorization = "COGNITO_USER_POOLS"
  authorizer_id = aws_api_gateway_authorizer.cognito.id
}

resource "aws_api_gateway_integration" "update_post" {
  rest_api_id = aws_api_gateway_rest_api.blog_api.id
  resource_id = aws_api_gateway_resource.post.id
  http_method = aws_api_gateway_method.update_post.http_method
  type        = "AWS_PROXY"
  uri         = aws_lambda_function.functions["update_post"].invoke_arn

  integration_http_method = "POST"
}

resource "aws_api_gateway_method" "delete_post" {
  rest_api_id   = aws_api_gateway_rest_api.blog_api.id
  resource_id   = aws_api_gateway_resource.post.id
  http_method   = "DELETE"
  authorization = "COGNITO_USER_POOLS"
  authorizer_id = aws_api_gateway_authorizer.cognito.id
}

resource "aws_api_gateway_integration" "delete_post" {
  rest_api_id = aws_api_gateway_rest_api.blog_api.id
  resource_id = aws_api_gateway_resource.post.id
  http_method = aws_api_gateway_method.delete_post.http_method
  type        = "AWS_PROXY"
  uri         = aws_lambda_function.functions["delete_post"].invoke_arn

  integration_http_method = "POST"
}

# API Gateway deployment
resource "aws_api_gateway_deployment" "api" {
  rest_api_id = aws_api_gateway_rest_api.blog_api.id

  depends_on = [
    aws_api_gateway_integration.get_posts,
    aws_api_gateway_integration.create_post,
    aws_api_gateway_integration.update_post,
    aws_api_gateway_integration.delete_post
  ]

  lifecycle {
    create_before_destroy = true
  }
}

# API Gateway stage
resource "aws_api_gateway_stage" "api" {
  deployment_id = aws_api_gateway_deployment.api.id
  rest_api_id   = aws_api_gateway_rest_api.blog_api.id
  stage_name    = var.environment

  tags = local.tags
}

# Lambda permissions for API Gateway
resource "aws_lambda_permission" "api_gateway" {
  for_each = local.lambda_functions

  statement_id  = "AllowAPIGatewayInvoke"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.functions[each.key].function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_api_gateway_rest_api.blog_api.execution_arn}/*/*"
} 