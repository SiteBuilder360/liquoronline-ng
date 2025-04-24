# Liquor Online Store - Frontend

This is the client-side application for the Liquor Online Store, built with React and Vite.

## Features

- User authentication and profile management
- Product browsing with filters and search
- Shopping cart and wishlist functionality
- Checkout process
- Admin dashboard for product and order management
- Responsive design for all devices

## Prerequisites

- Node.js (v20.x or higher recommended)
- npm (v10.x or higher)
- Backend server running (see main README.md)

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
   This will start the Vite development server at http://localhost:8080 by default.

## Environment Variables

Create a `.env.local` file in the client directory with:

```
# Backend API base URL (REQUIRED - client code depends on this variable)
VITE_API_BASE_URL=http://localhost:8081


# API and Socket configuration
VITE_API_URL=http://localhost:8081
VITE_SOCKET_URL=http://localhost:8081

# Client configuration
VITE_CLIENT_PORT=8080


# MinIO/S3 configuration for image storage
VITE_MINIO_BASE_URL=https://your-minio-server.com/your-bucket-name

# Google OAuth (optional)
VITE_GOOGLE_CLIENT_ID=your-google-client-id
```

⚠️ **IMPORTANT**: The `VITE_API_BASE_URL` variable is required for all API requests. If this variable is missing, the client will not be able to communicate with the server, and no products will appear. This is the most common cause of connection issues.

## Variable Explanations

- `VITE_API_BASE_URL`: The base URL for all API requests (REQUIRED)
- `VITE_API_URL`: Used for API proxy configuration in development
- `VITE_SOCKET_URL`: Used for WebSocket connections
- `VITE_CLIENT_PORT`: The port where the client runs (default: 8080)
- `VITE_MINIO_BASE_URL`: Base URL for image storage
- `VITE_GOOGLE_CLIENT_ID`: For Google authentication (optional)

## Available Scripts

- `npm run dev` - Start the development server (will run on port 8080 by default)
- `npm run build` - Build for production
- `npm run preview` - Preview the production build
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier

## Authentication

The application uses JWT for authentication, stored in HTTP-only cookies. It includes:

- User registration and login
- Admin login (separate from user authentication)
- Protected routes for authenticated users and admins
- Google OAuth integration (optional)

## Image Upload

The application uses MinIO/S3 compatible storage for uploading and serving images:

1. Uses pre-signed URLs for client-side uploads directly to MinIO/S3
2. Includes a backup server-side upload mechanism
3. Handles image previews and validation before upload

## Troubleshooting

- **API Connection Issues**: Make sure the backend server is running on port 8081 and the `VITE_API_BASE_URL` is correctly set to http://localhost:8081.
- **No Products Appearing**: Check if server is connected correctly and the MongoDB database has products.
- **Port Conflicts**: If port 8080 is already in use, you can set a different port in your `.env.local` file using `VITE_CLIENT_PORT`.
- **Build Errors**: Check that all dependencies are installed correctly with `npm install`.
- **ARM64 Platform Issues**: If you encounter any errors related to `@rollup/rollup-linux-arm64-musl`, you can safely remove it from node_modules as it's only needed for ARM64 Linux builds.

## Browser Compatibility

The application is tested and supported on:
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type aware lint rules:

- Configure the top-level `parserOptions` property like this:

```js
export default tseslint.config({
  languageOptions: {
    // other options...
    parserOptions: {
      project: ['./tsconfig.node.json', './tsconfig.app.json'],
      tsconfigRootDir: import.meta.dirname,
    },
  },
})
```

- Replace `tseslint.configs.recommended` to `tseslint.configs.recommendedTypeChecked` or `tseslint.configs.strictTypeChecked`
- Optionally add `...tseslint.configs.stylisticTypeChecked`
- Install [eslint-plugin-react](https://github.com/jsx-eslint/eslint-plugin-react) and update the config:

```js
// eslint.config.js
import react from 'eslint-plugin-react'

export default tseslint.config({
  // Set the react version
  settings: { react: { version: '18.3' } },
  plugins: {
    // Add the react plugin
    react,
  },
  rules: {
    // other rules...
    // Enable its recommended rules
    ...react.configs.recommended.rules,
    ...react.configs['jsx-runtime'].rules,
  },
})
```
