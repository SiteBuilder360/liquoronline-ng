# Liquor Online Store - Backend API

This is the server-side application for the Liquor Online Store, built with Node.js, Express, and MongoDB.

## Features

- RESTful API endpoints for all application features
- MongoDB database integration
- User and admin authentication with JWT
- MinIO/S3 integration for image storage
- Product management with Excel file integration
- Order processing and management
- Real-time updates using Socket.io

## Prerequisites

- Node.js (v20.x or higher recommended)
- npm (v10.x or higher)
- MongoDB (local instance or MongoDB Atlas)
- MinIO server or S3-compatible storage

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set up environment variables (see below)

3. Start the development server:
   ```bash
   npm run dev
   ```
   This will start the Express API server at http://localhost:8081 by default.

## Environment Variables

Create a `.env.local` file in the server directory with:

```
# Server configuration
NODE_ENV=development
PORT=8081
CLIENT_URL=http://localhost:8080

# MongoDB connection string
MONGODB_URI=mongodb://localhost:27017/liquoronline
# Or for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/liquoronline

# JWT secret for authentication
JWT_SECRET=your-secret-key-at-least-32-chars-long

# MinIO/S3 configuration
MINIO_SERVER=your-minio-server.com
MINIO_ACCESS_KEY=your-access-key
MINIO_ACCESS_SECRET=your-secret-key
MINIO_BUCKET=your-bucket-name
MINIO_USE_SSL=true

# Email configuration (SMTP)
EMAIL_SMTP_USER=your-email@gmail.com
EMAIL_SMTP_PASSWORDWORD=your-app-password
EMAIL_SMTP_HOST=smtp.gmail.com
EMAIL_SMTP_PORT=465
EMAIL_SMTP_SECURE=true
EMAIL_FROM=Liquor Online <your-email@gmail.com>
```

⚠️ **IMPORTANT**: 
- The `PORT` variable determines where your server runs. The default is 8081.
- The `CLIENT_URL` must match your client's actual URL (http://localhost:8080 by default) for CORS to work correctly.
- These values must be synchronized with your client's `VITE_API_BASE_URL` setting.

## Variable Explanations

- `PORT`: The port where the server runs (default: 8081)
- `CLIENT_URL`: The client's URL for CORS settings (default: http://localhost:8080)
- `MONGODB_URI`: Connection string for MongoDB database
- `JWT_SECRET`: Secret key for JWT token generation and validation
- `MINIO_*`: Configuration for MinIO/S3 storage

## Available Scripts

- `npm run dev` - Start the development server with nodemon (auto-restart on changes)
- `npm start` - Start the server in production mode

## Database Seeding

If you need to populate your database with sample products, run:

```bash
node scripts/seedBasicProducts.js
```

This will add 5 sample products to the database. You can run this if no products are appearing in the client.

## Troubleshooting

- **CORS Errors**: Ensure `CLIENT_URL` in server .env.local matches your client's actual URL (http://localhost:8080)
- **Client Connection Issues**: Verify that the client's `VITE_API_BASE_URL` is set to http://localhost:8081
- **No Products**: If MongoDB is empty, run the database seeding script
- **MongoDB Connection Issues**: Ensure MongoDB is running and the connection string is correct
- **JWT Errors**: Make sure the JWT_SECRET is properly set and consistent
- **MinIO/S3 Errors**: Verify credentials and bucket existence
- **Email Sending Failures**: Check email service credentials and settings
- **Port Conflicts**: If port 8081 is already in use, change the `PORT` in your `.env.local` file and update the client configuration accordingly 