# Liquor Online Store - Frontend

## Environment Variables

This application uses environment variables to configure the backend API URL. This makes it easy to switch between different environments (development, staging, production) without changing the code.

### Available Environment Variables

- `VITE_API_BASE_URL`: The base URL of the backend API (e.g., http://localhost:5000)
- `VITE_GOOGLE_CLIENT_ID`: Google OAuth client ID for authentication
- `VITE_CLOUDINARY_CLOUD_NAME`: Your Cloudinary cloud name for image uploads
- `VITE_CLOUDINARY_UPLOAD_PRESET`: Cloudinary upload preset name (must be set to "unsigned" in Cloudinary dashboard)

### Environment Files

There are different environment files for different environments:

- `.env.local`: Used for local development (not committed to Git)
- `.env.production`: Used for production builds

Example of `.env.local`:

```
# 👇 Backend API base URL. Change this when the server URL changes (e.g., during deployment).
VITE_API_BASE_URL=http://localhost:5000
VITE_GOOGLE_CLIENT_ID=your-google-client-id

# Cloudinary configuration
VITE_CLOUDINARY_CLOUD_NAME=your-cloud-name
VITE_CLOUDINARY_UPLOAD_PRESET=your-upload-preset
```

Example of `.env.production`:

```
# 👇 Backend API base URL. Change this when the server URL changes (e.g., during deployment).
VITE_API_BASE_URL=https://api.your-production-domain.com
VITE_GOOGLE_CLIENT_ID=your-google-client-id

# Cloudinary configuration
VITE_CLOUDINARY_CLOUD_NAME=your-cloud-name
VITE_CLOUDINARY_UPLOAD_PRESET=your-upload-preset
```

### How to Use

When you need to access the API URL in your code, use:

```javascript
const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;
```

For example, to create the full API URL for a specific endpoint:

```javascript
const API_URL = import.meta.env.VITE_API_BASE_URL + '/api';
const response = await fetch(`${API_URL}/products`);
```

## Running the Application

1. Create a `.env.local` file with the required environment variables
2. Install dependencies: `npm install`
3. Start the development server: `npm run dev`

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
