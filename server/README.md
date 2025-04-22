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

4. Start in production mode:
   ```bash
   npm start
   ```

## Environment Variables

This application uses environment variables to configure various aspects of the API. Create the following files in the server directory:

### `.env.local` (Development)

```
# Server configuration
NODE_ENV=development
PORT=8081
CLIENT_URL=http://localhost:5173

# MongoDB connection string
MONGODB_URI=mongodb://localhost:27017/liquoronline
# Or for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/liquoronline

# JWT secret for authentication
JWT_SECRET=your-secret-key-at-least-32-chars-long

# MinIO/S3 configuration
MINIO_SERVER=your-minio-server.com
MINIO_ACCESS_KEY=your-access-key
MINIO_SECRET_KEY=your-secret-key
MINIO_BUCKET=your-bucket-name
MINIO_REGION=us-east-1
MINIO_USE_SSL=true

# Email configuration (SMTP)
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_SMTP_HOST=smtp.gmail.com
EMAIL_SMTP_PORT=465
EMAIL_SMTP_SECURE=true
EMAIL_FROM=Liquor Online <your-email@gmail.com>
```

### `.env.production` (Production)

```
# Server configuration
NODE_ENV=production
PORT=8081
CLIENT_URL=https://your-production-domain.com

# MongoDB connection string
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/liquoronline

# JWT secret for authentication
JWT_SECRET=your-production-secret-key-at-least-32-chars-long

# MinIO/S3 configuration
MINIO_SERVER=your-minio-server.com
MINIO_ACCESS_KEY=your-access-key
MINIO_SECRET_KEY=your-secret-key
MINIO_BUCKET=your-production-bucket-name
MINIO_REGION=us-east-1
MINIO_USE_SSL=true

# Email configuration (SMTP)
EMAIL_USER=your-production-email@gmail.com
EMAIL_PASSWORD=your-production-app-password
EMAIL_SMTP_HOST=smtp.gmail.com
EMAIL_SMTP_PORT=465
EMAIL_SMTP_SECURE=true
EMAIL_FROM=Liquor Online <your-production-email@gmail.com>
```

## Project Structure

```
server/
├── config/           # Configuration files
│   └── db.js         # Database connection
├── middleware/       # Express middleware
│   ├── auth.js       # Authentication middleware
│   └── validators.js # Input validation middleware
├── models/           # Mongoose models
│   ├── User.js       # User model
│   ├── Admin.js      # Admin model
│   ├── Product.js    # Product model
│   └── ...           # Other models
├── routes/           # API routes
│   ├── admin.js      # Admin routes
│   ├── products.js   # Product routes
│   ├── users.js      # User routes
│   ├── uploadRoutes.js # File upload routes
│   └── ...           # Other routes
├── services/         # Business logic services
├── utils/            # Utility functions
├── temp/             # Temporary file storage
├── public/           # Publicly accessible files
│   └── products.xlsx # Excel file for product management
├── backups/          # Excel file backups
├── index.js          # Application entry point
└── .env.local        # Environment variables
```

## API Endpoints

### Authentication
- `POST /api/users/register` - Register a new user
- `POST /api/users/login` - User login
- `POST /api/users/logout` - User logout
- `GET /api/users/check-auth` - Check authentication status

### Admin
- `POST /api/admin/login` - Admin login
- `POST /api/admin/logout` - Admin logout
- `GET /api/admin/check-auth` - Check admin authentication

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Add a new product
- `PUT /api/products/:id` - Update a product
- `DELETE /api/products/:id` - Delete a product
- `GET /api/products/structure` - Get Excel file structure

### File Upload
- `GET /api/upload/test-connection` - Test MinIO/S3 connection
- `POST /api/upload/presigned-url` - Get pre-signed URL for client-side uploads
- `POST /api/upload/upload` - Server-side file upload

### Orders
- `GET /api/orders` - Get all orders (admin)
- `GET /api/orders/user` - Get current user's orders
- `POST /api/orders` - Create a new order
- `PUT /api/orders/:id` - Update order status

## Excel File Integration

The application uses an Excel file (`server/public/products.xlsx`) to manage product data. This provides:

1. Centralized Excel file management through the Express server
2. API endpoints for CRUD operations on products
3. Automatic backups of the Excel file before changes
4. Consistent data access across the entire application

## MinIO/S3 Integration

The application uses MinIO or S3-compatible storage for file uploads:

1. Provides pre-signed URLs for direct client-side uploads
2. Includes a server-side upload fallback option
3. Automatically tests connection and permissions

## Troubleshooting

- **MongoDB Connection Issues**: Ensure MongoDB is running and the connection string is correct
- **JWT Errors**: Make sure the JWT_SECRET is properly set and consistent
- **MinIO/S3 Errors**: Verify credentials and bucket existence
- **Email Sending Failures**: Check email service credentials and settings

## Socket.io Integration

The application uses Socket.io for real-time updates:

1. Product stock updates
2. Order status notifications
3. Admin notifications 