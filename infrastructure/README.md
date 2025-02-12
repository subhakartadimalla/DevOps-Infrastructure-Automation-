# Blog IT Infrastructure

This directory contains the Terraform configuration for the Blog IT application infrastructure.

## Architecture

The infrastructure consists of the following components:

-  **EC2 Instance**: Hosts the React frontend application
-  **API Gateway**: Manages the REST API endpoints
-  **Lambda Functions**: Handle backend business logic
-  **DynamoDB**: Stores blog posts and user data
-  **S3 Bucket**: Stores media files
-  **Cognito**: Handles user authentication and authorization
-  **VPC**: Network infrastructure with public subnet

## Prerequisites

-  AWS Account with appropriate permissions
-  Terraform >= 1.0.0
-  AWS CLI configured with appropriate credentials
-  S3 bucket for Terraform state (specified in providers.tf)
-  DynamoDB table for state locking (specified in providers.tf)

## Directory Structure

```
infrastructure/
├── main.tf          # Main Terraform configuration
├── variables.tf     # Input variables
├── outputs.tf       # Output values
├── providers.tf     # Provider configuration
├── vpc.tf          # VPC and networking resources
├── ec2.tf          # EC2 instance resources
├── lambda.tf       # Lambda and API Gateway resources
├── storage.tf      # DynamoDB and S3 resources
├── cognito.tf      # Cognito resources
├── locals.tf       # Local variables
└── templates/      # Template files
    └── user_data.sh.tpl  # EC2 user data script
```

## Usage

1. Initialize Terraform:

   ```bash
   terraform init
   ```

2. Review the changes:

   ```bash
   terraform plan
   ```

3. Apply the changes:

   ```bash
   terraform apply
   ```

4. To destroy the infrastructure:
   ```bash
   terraform destroy
   ```

## Important Notes

-  The infrastructure is designed to run in the AWS free tier where possible
-  Make sure to update the variables in `variables.tf` according to your needs
-  The S3 backend configuration in `providers.tf` needs to be updated with your state bucket
-  Remember to create an EC2 key pair named according to the `key_name` variable

## Security Considerations

-  EC2 instance is placed in a public subnet but with restricted security group rules
-  S3 bucket has public access blocked
-  Cognito is used for user authentication
-  All sensitive data is encrypted at rest
-  HTTPS is enforced for all API endpoints

## Cost Considerations

The following resources may incur costs:

-  EC2 instance (t2.micro - free tier eligible)
-  API Gateway requests
-  Lambda invocations
-  DynamoDB storage and requests
-  S3 storage and requests
-  Cognito users beyond free tier limits

## Monitoring and Maintenance

-  CloudWatch metrics are available for all services
-  Lambda logs are stored in CloudWatch Logs
-  EC2 instance logs are available in CloudWatch Logs
-  S3 access logs can be enabled if needed
-  DynamoDB capacity can be adjusted based on usage

## Outputs

After applying the infrastructure, you'll get the following outputs:

-  Frontend URL (EC2 public IP/DNS)
-  API Gateway endpoint URL
-  Cognito User Pool ID and Client ID
-  S3 bucket name and domain
-  DynamoDB table name
-  VPC and subnet IDs

## Contributing

1. Create a new branch for your changes
2. Make your changes and test them
3. Submit a pull request with a clear description of the changes

## License

This infrastructure code is licensed under the MIT License.
