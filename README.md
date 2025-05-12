# Liquor Online eCommerce Platform

A full-featured online liquor store with product management, user authentication, admin dashboard, and MinIO S3 integration for image storage.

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

### Docker Compose

#### Getting started

Use the provided ``docker-compose.yml``.

In the same directory, create the environment files for client and server with the required values.

```
.env.client
.env.server
```

Also, create this ``.env`` file for docker.

```
MONGO_INITDB_ROOT_USERNAME=admin
MONGO_INITDB_ROOT_PASSWORD=securepassword
MONGO_INITDB_DATABASE=admin
```

#### Usage

Now you can manage the docker compose stack:

```
docker compose pull

docker compose down

docker compose up

docker compose up -d
```

By default it will use the pre-built image from GitHub Container Registry, but you can alter the ``docker-compose.yml`` with the included example to build locally (you will need to clone the repository for that).

### Node

Follow these steps to get the project up and running:

```bash
# Clone the repository
git clone <repository-url>
cd liquoronline-ng

# Install all dependencies (client and server)
npm run install-all

# Or to install client dependencies only:
cd client
npm install
# This will install all required Tailwind CSS plugins including:
# @tailwindcss/typography, @tailwindcss/forms, @tailwindcss/aspect-ratio

# Set up environment variables (see below)

# Start both client and server in development mode
npm run dev
```

> **Note**: The frontend client runs on port 8080 by default, and the backend API runs on port 8081.

## Environment Variables Setup

The application requires several environment variables to be configured properly. Create the following environment files:

### Client Environment Variables

Create a `.env.local` file in the `client` directory with:

```
# Backend API base URL (REQUIRED - client code depends on this)
VITE_API_BASE_URL=http://localhost:8081

# API and Socket configuration
VITE_API_URL=http://localhost:8081
VITE_SOCKET_URL=http://localhost:8081

# Client configuration
VITE_CLIENT_PORT=8080

# MinIO/S3 configuration for image storage
MINIO_URL=https://your-minio-server.com/your-bucket-name
```

⚠️ **IMPORTANT**: The `VITE_API_BASE_URL` variable is required by the client code and must be correctly set to your server URL. If this variable is missing, the client will not be able to communicate with the server.

### Server Environment Variables

Create a `.env.local` file in the `server` directory with:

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
```

### Starting Components Individually

If you need to start the client or server separately:

```bash
# Start the client (Vite development server)
cd client
npm run dev
# The client will be available at http://localhost:8080

# Start the server (Express API)
cd server
npm run dev
# The API will be available at http://localhost:8081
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

### Seeding Data

If your MongoDB database is empty, you can use the provided scripts to seed sample data:

```bash
cd server
node scripts/seedBasicProducts.js
```

## Deployment

See the [GITHUB_ACTIONS_SETUP.md](./GITHUB_ACTIONS_SETUP.md) file for instructions on setting up automated deployment using GitHub Actions.

## Troubleshooting

- **Client-Server Connection Issues**: Ensure `VITE_API_BASE_URL` in client's `.env.local` matches your server URL (http://localhost:8081).
- **No Products Appearing**: Check if MongoDB has products. Run the seed script if needed.
- **MongoDB Connection Issues**: Ensure your MongoDB server is running and the connection string is correct.
- **MinIO/S3 Upload Problems**: Check that your MinIO/S3 credentials are correct and the bucket has proper permissions.
- **Port Conflicts**: If port 8081 is already in use, change the `PORT` in your server's `.env` file. If port 8080 is in use, set a different port in your client's `.env.local` file using `VITE_CLIENT_PORT`.
- **Client Not Starting**: Make sure you're using the correct command `npm run dev` in the client directory. Check browser console for any errors.
- **Server Not Starting**: Verify MongoDB is running and the connection string is correct in your `.env.local` file.
- **ARM64 Platform Issues**: If you encounter any errors related to `@rollup/rollup-linux-arm64-musl`, you can safely remove it from node_modules as it's only needed for ARM64 Linux builds.

## License

This project is licensed under the MIT License - see the LICENSE file for details. 
