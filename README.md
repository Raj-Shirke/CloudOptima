# CloudOptima – Intelligent AWS Cost Optimization Platform

CloudOptima is a cloud cost monitoring and optimization platform designed to help users analyze AWS expenditure, monitor resource utilization, identify potential cost-saving opportunities, and forecast future cloud expenses.

## Current Features

- AWS authentication using Boto3
- S3 bucket inventory
- EC2 instance inventory
- EBS volume inventory
- Unattached EBS volume detection
- Monthly AWS cost analysis
- Service-wise expenditure analysis
- Historical cost analysis
- API caching to reduce unnecessary AWS requests
- EC2 CPU utilization monitoring
- REST APIs with Swagger documentation
- Rule-based cost optimization recommendation engine
- Unattached and oversized EBS storage detection
- Stopped EC2 instance detection
- EC2 CPU utilization analysis
- Instance rightsizing recommendations
- Priority-based recommendation classification
- Automated recommendation engine testing

## Technology Stack

### Backend

- Python
- FastAPI
- Boto3
- Uvicorn
- Cachetools

### Backend Security and Reliability

- API key authentication for protected endpoints
- Secure environment variable management
- Centralized AWS exception handling
- Application logging with automatic log rotation
- CORS middleware configuration
- Application health monitoring endpoint
- Read-only AWS resource analysis

### AWS Services

- Amazon EC2
- Amazon S3
- Amazon EBS
- AWS Cost Explorer
- Amazon CloudWatch

### Planned Technologies

- React.js
- Tailwind CSS
- Recharts
- Amazon DynamoDB
- Pandas
- Scikit-learn
- AWS Lambda
- Amazon EventBridge
- Amazon SNS

### Frontend Features

- Responsive React dashboard
- Tailwind CSS styling
- Reusable UI components
- React Router navigation
- FastAPI backend integration
- AWS resource inventory interface
- Service-wise cost analysis
- Priority-based optimization recommendations
- Local API authentication interface

### Frontend Technologies

- React.js
- Vite
- Tailwind CSS
- Lucide React
- React Router

## Planned Features

- Intelligent cost optimization recommendations
- Interactive cloud analytics dashboard
- Machine learning-based cost forecasting
- Automated cost alerts
- AWS cloud deployment
- Secure authentication and authorization

### Cloud Analytics and Visualization

- Historical AWS cost visualization using area charts
- Service-wise cost distribution using donut charts
- EC2 CPU utilization monitoring using grouped bar charts
- Priority-based recommendation visualization
- Interactive historical cost filters
- Live AWS data integration
- Clearly labelled synthetic Demo Mode
- Independent API error handling
- Responsive chart components using Recharts

### AWS DynamoDB Integration

- Persistent cloud database using Amazon DynamoDB
- Single-table NoSQL database architecture
- Partition key and sort key implementation
- Historical AWS cost storage
- Service expenditure snapshots
- Resource inventory snapshots
- Optimization recommendation storage
- Secure GET and POST REST API endpoints
- React database management interface
- Efficient partition-based database queries
- Persistent storage for future ML forecasting

## Project Status

Under active development.

## Security

AWS credentials are not stored in the repository. Local development uses AWS CLI authentication.

## Author

Raj Anil Shirke
