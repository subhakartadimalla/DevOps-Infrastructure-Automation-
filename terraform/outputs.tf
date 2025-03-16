output "frontend_url" {
  description = "URL for the frontend application"
  value       = "https://${var.domain_name}"
}

output "backend_url" {
  description = "URL for the backend API"
  value       = "https://api.${var.domain_name}"
}

output "frontend_ecr_repository_url" {
  description = "ECR Repository URL for frontend images"
  value       = aws_ecr_repository.frontend.repository_url
}

output "backend_ecr_repository_url" {
  description = "ECR Repository URL for backend images"
  value       = aws_ecr_repository.backend.repository_url
}

output "mongodb_connection_string" {
  description = "MongoDB connection string"
  value       = "mongodb+srv://${var.mongodb_atlas_database_username}:${var.mongodb_atlas_database_password}@${mongodbatlas_cluster.blogit.name}.mongodb.net/blog?retryWrites=true&w=majority"
  sensitive   = true
}

output "frontend_load_balancer_dns" {
  description = "DNS name of the frontend load balancer"
  value       = aws_lb.frontend.dns_name
}

output "backend_load_balancer_dns" {
  description = "DNS name of the backend load balancer"
  value       = aws_lb.backend.dns_name
}

output "nameservers" {
  description = "Nameservers for the Route53 zone"
  value       = aws_route53_zone.main.name_servers
} 