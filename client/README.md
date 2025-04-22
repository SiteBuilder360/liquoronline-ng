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

4. Build for production:
   ```bash
   npm run build
   ```

## Environment Variables

This application uses environment variables to configure various aspects of the app. Create the following files in the client directory:

### `.env.local` (Development)

```
# Backend API base URL (required)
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

### `.env.production` (Production)

```
# Backend API base URL (required)
VITE_API_BASE_URL=https://api.your-production-domain.com

# MinIO/S3 configuration for image storage
VITE_MINIO_BASE_URL=https://your-minio-server.com/your-bucket-name

# Google OAuth (optional)
VITE_GOOGLE_CLIENT_ID=your-google-client-id
```

## Project Structure

```
client/
├── public/          # Public assets
├── src/             # Source code
│   ├── assets/      # Static assets (images, fonts, etc.)
│   │   ├── admin/   # Admin-specific components
│   │   ├── common/  # Common UI components
│   │   ├── home/    # Homepage components
│   │   └── ...
│   ├── contexts/    # React context providers
│   ├── hooks/       # Custom React hooks
│   ├── pages/       # Page components
│   │   ├── admin/   # Admin pages
│   │   └── ...      # User-facing pages
│   ├── utils/       # Utility functions
│   ├── App.jsx      # Main application component
│   └── main.jsx     # Application entry point
└── .env.local       # Environment variables
```

## Available Scripts

- `npm run dev` - Start the development server
- `npm run build` - Build for production
- `npm run preview` - Preview the production build
- `npm run lint` - Run ESLint
- `npm run test` - Run tests (if configured)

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

- **API Connection Issues**: Make sure the backend server is running and the `VITE_API_BASE_URL` is correctly set.
- **Login Problems**: Check that cookies are enabled in your browser.
- **Image Upload Issues**: Verify the MinIO configuration in both frontend and backend.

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
