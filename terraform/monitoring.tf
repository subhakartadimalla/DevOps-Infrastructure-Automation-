# CloudWatch Dashboard
resource "aws_cloudwatch_dashboard" "main" {
  dashboard_name = "${var.app_name}-dashboard-${var.environment}"

  dashboard_body = jsonencode({
    widgets = [
      {
        type   = "metric"
        x      = 0
        y      = 0
        width  = 12
        height = 6
        properties = {
          metrics = [
            ["AWS/ECS", "CPUUtilization", "ClusterName", aws_ecs_cluster.blogit_cluster.name, "ServiceName", aws_ecs_service.frontend.name, { "stat" = "Average" }],
            ["AWS/ECS", "CPUUtilization", "ClusterName", aws_ecs_cluster.blogit_cluster.name, "ServiceName", aws_ecs_service.backend.name, { "stat" = "Average" }]
          ]
          period = 300
          title  = "ECS CPU Utilization"
          region = var.aws_region
          view   = "timeSeries"
        }
      },
      {
        type   = "metric"
        x      = 12
        y      = 0
        width  = 12
        height = 6
        properties = {
          metrics = [
            ["AWS/ECS", "MemoryUtilization", "ClusterName", aws_ecs_cluster.blogit_cluster.name, "ServiceName", aws_ecs_service.frontend.name, { "stat" = "Average" }],
            ["AWS/ECS", "MemoryUtilization", "ClusterName", aws_ecs_cluster.blogit_cluster.name, "ServiceName", aws_ecs_service.backend.name, { "stat" = "Average" }]
          ]
          period = 300
          title  = "ECS Memory Utilization"
          region = var.aws_region
          view   = "timeSeries"
        }
      },
      {
        type   = "metric"
        x      = 0
        y      = 6
        width  = 12
        height = 6
        properties = {
          metrics = [
            ["AWS/ApplicationELB", "RequestCount", "LoadBalancer", aws_lb.frontend.arn_suffix, { "stat" = "Sum" }],
            ["AWS/ApplicationELB", "RequestCount", "LoadBalancer", aws_lb.backend.arn_suffix, { "stat" = "Sum" }]
          ]
          period = 300
          title  = "ALB Request Count"
          region = var.aws_region
          view   = "timeSeries"
        }
      },
      {
        type   = "metric"
        x      = 12
        y      = 6
        width  = 12
        height = 6
        properties = {
          metrics = [
            ["AWS/ApplicationELB", "TargetResponseTime", "LoadBalancer", aws_lb.frontend.arn_suffix, { "stat" = "Average" }],
            ["AWS/ApplicationELB", "TargetResponseTime", "LoadBalancer", aws_lb.backend.arn_suffix, { "stat" = "Average" }]
          ]
          period = 300
          title  = "ALB Response Time"
          region = var.aws_region
          view   = "timeSeries"
        }
      }
    ]
  })
}

# CPU Utilization Alarm for Frontend
resource "aws_cloudwatch_metric_alarm" "frontend_cpu_high" {
  alarm_name          = "${var.app_name}-frontend-cpu-high-${var.environment}"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = 2
  metric_name         = "CPUUtilization"
  namespace           = "AWS/ECS"
  period              = 300
  statistic           = "Average"
  threshold           = 80
  alarm_description   = "This metric monitors ECS frontend CPU utilization"
  
  dimensions = {
    ClusterName = aws_ecs_cluster.blogit_cluster.name
    ServiceName = aws_ecs_service.frontend.name
  }
  
  alarm_actions = [aws_sns_topic.alarms.arn]
}

# CPU Utilization Alarm for Backend
resource "aws_cloudwatch_metric_alarm" "backend_cpu_high" {
  alarm_name          = "${var.app_name}-backend-cpu-high-${var.environment}"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = 2
  metric_name         = "CPUUtilization"
  namespace           = "AWS/ECS"
  period              = 300
  statistic           = "Average"
  threshold           = 80
  alarm_description   = "This metric monitors ECS backend CPU utilization"
  
  dimensions = {
    ClusterName = aws_ecs_cluster.blogit_cluster.name
    ServiceName = aws_ecs_service.backend.name
  }
  
  alarm_actions = [aws_sns_topic.alarms.arn]
}

# SNS Topic for Alarms
resource "aws_sns_topic" "alarms" {
  name = "${var.app_name}-alarms-${var.environment}"
}

# Log Metric Filter for Error Logs
resource "aws_cloudwatch_log_metric_filter" "error_logs" {
  name           = "${var.app_name}-error-logs-${var.environment}"
  pattern        = "ERROR"
  log_group_name = aws_cloudwatch_log_group.backend.name

  metric_transformation {
    name      = "ErrorCount"
    namespace = "${var.app_name}/Errors"
    value     = "1"
  }
}

# Error Count Alarm
resource "aws_cloudwatch_metric_alarm" "error_count" {
  alarm_name          = "${var.app_name}-error-count-${var.environment}"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = 1
  metric_name         = "ErrorCount"
  namespace           = "${var.app_name}/Errors"
  period              = 300
  statistic           = "Sum"
  threshold           = 5
  alarm_description   = "This metric monitors error count in backend logs"
  
  alarm_actions = [aws_sns_topic.alarms.arn]
} 