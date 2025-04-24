# GitHub Actions Deployment Setup

This document explains how to set up the GitHub Actions deployment workflow for Liquor Online.

## Required Secrets

The deployment workflow requires the following secrets to be set up in your GitHub repository:

### Client Environment Variables
- `API_BASE_URL`: The base URL for the API (e.g., https://api.yourdomain.com)
- `MINIO_BASE_URL`: The base URL for MinIO access (e.g., https://minio.yourdomain.com)

### Server Environment Variables
- `PORT`: The port on which the server will run
- `JWT_SECRET`: Secret key for JWT token generation
- `MONGO_URI`: MongoDB connection URI
- `MINIO_ENDPOINT`: MinIO server endpoint
- `MINIO_PORT`: MinIO server port
- `MINIO_USE_SSL`: Whether to use SSL for MinIO connection (true/false)
- `MINIO_ACCESS_KEY`: MinIO access key
- `MINIO_ACCESS_SECRET`: MinIO secret key
- `MINIO_BUCKET_NAME`: MinIO bucket name for storing files

### Deployment Secrets
- `SSH_HOST`: The hostname or IP address of your deployment server
- `SSH_USERNAME`: The username for SSH access
- `SSH_PRIVATE_KEY`: The private SSH key for authentication
- `SSH_PORT`: The SSH port (usually 22)
- `DEPLOY_PATH`: The path on the server where the application is deployed

## Setting Up Secrets

1. Go to your GitHub repository
2. Click on "Settings"
3. In the left sidebar, click on "Secrets and variables" -> "Actions"
4. Click on "New repository secret"
5. Add each of the secrets listed above with their appropriate values

## Deployment Process

The workflow will:

1. Build the client and server applications
2. Set up environment variables using the secrets
3. Deploy to your server using SSH
4. Restart the application using PM2

## Manual Deployment

You can also manually trigger the deployment by:

1. Going to the "Actions" tab in your GitHub repository
2. Selecting the "Deploy Application" workflow
3. Clicking on "Run workflow"
4. Selecting the branch you want to deploy from
5. Clicking "Run workflow"

## Troubleshooting

If the deployment fails, check the workflow logs in the GitHub Actions tab for error messages. 