# Liquor Online Store with Admin Dashboard

A full-featured online liquor store with product management, user authentication, admin dashboard, and MinIO S3 integration for image storage.

<<<<<<< HEAD
## Project Structure
=======
### Server Setup for Excel File Management
>>>>>>> 67abe6276bad3311da228b1e5174ad75e8ec52e2

The project is organized into two main components:

- **Client**: React.js frontend (Vite) in the `client` directory
- **Server**: Node.js/Express backend in the `server` directory

## Prerequisites

Before you begin, ensure you have the following installed:
- [Node.js](https://nodejs.org/) (v20.x or higher recommended)
- [npm](https://www.npmjs.com/) (v10.x or higher)
- [MongoDB](https://www.mongodb.com/) (local or Atlas)
- [MinIO](https://min.io/) or S3-compatible storage (for image uploads)

## Quick Start

Follow these steps to get the project up and running:

<<<<<<< HEAD
```bash
# Clone the repository
git clone <repository-url>
cd liquoronline-ng
=======
2. **Setup ``server/.env.production``, example:**

   ```
   NODE_ENV= # optional, set to production if required
   PORT=5000
   MONGODB_URI=
   EMAIL_SMTP_HOST=
   EMAIL_SMTP_POST=
   EMAIL_SMTP_SECURE= # optional, defaults to true
   EMAIL_USER=
   EMAIL_PASSWORD=
   ```

3. **Copy Excel File to Server**
>>>>>>> 67abe6276bad3311da228b1e5174ad75e8ec52e2

# Install all dependencies (client and server)
npm run install-all

<<<<<<< HEAD
# Set up environment variables (see below)
=======
4. **Start Development Environment**
>>>>>>> 67abe6276bad3311da228b1e5174ad75e8ec52e2

# Start both client and server in development mode
npm run dev
```

## Environment Variables Setup

The application requires several environment variables to be configured properly. Create the following environment files:

### Root Directory

Create a `.env` file in the root directory with:

```
NODE_ENV=development
```

### Client Environment Variables

Create a `.env.local` file in the `client` directory with:

```
# API Base URL - point to your Express server
VITE_API_BASE_URL=http://localhost:5000

# MinIO/S3 configuration for image storage
VITE_MINIO_BASE_URL=https://your-minio-server.com/your-bucket-name

# Google OAuth (optional)
VITE_GOOGLE_CLIENT_ID=your-google-client-id
```

### Server Environment Variables

Create a `.env.local` file in the `server` directory with:

```
# Server configuration
NODE_ENV=development
PORT=5000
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

# Email service (for order confirmations and notifications)
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=Liquor Online <your-email@gmail.com>
```

## Available Scripts

In the project root directory, you can run:

```bash
# Install all dependencies (client and server)
npm run install-all

# Start both client and server in development mode
npm run dev

# Start only the client in development mode
npm run client

# Start only the server in development mode
npm run server

# Build the client
npm run build

# Run the server in production mode
npm run start
```

## Project Features

### Client (Frontend)

- User authentication (register, login, profile management)
- Product browsing with filters and search
- Shopping cart and wishlist functionality
- Checkout process with payment integration
- Responsive design for mobile and desktop
- Admin dashboard for product and order management

### Server (Backend)

- RESTful API endpoints for all application features
- MongoDB database integration
- User authentication with JWT
- MinIO/S3 integration for image storage
- Order processing and management
- Real-time updates using Socket.io

## Development Notes

### Excel File Integration

This project includes Excel file integration for product management. The Excel file is stored at `server/public/products.xlsx` and is used to maintain product data.

### Image Upload

The application uses MinIO/S3 compatible storage for image uploads. Ensure your MinIO/S3 bucket is properly configured with the correct permissions.

### Authentication

The application uses JWT for authentication. Tokens are stored in cookies for secure session management.

## Deployment

See the [GITHUB_ACTIONS_SETUP.md](./GITHUB_ACTIONS_SETUP.md) file for instructions on setting up automated deployment using GitHub Actions.

## Troubleshooting

- **MongoDB Connection Issues**: Ensure your MongoDB server is running and the connection string is correct.
- **MinIO/S3 Upload Problems**: Check that your MinIO/S3 credentials are correct and the bucket has proper permissions.
- **Port Conflicts**: If port 5000 is already in use, change the `PORT` in your server's `.env` file.

## License

This project is licensed under the MIT License - see the LICENSE file for details. 