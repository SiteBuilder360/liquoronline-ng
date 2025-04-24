# MinIO S3 Integration

This document explains the integration of MinIO S3 into the Liquor Online application, replacing the previous Cloudinary-based image hosting.

## Overview

The application now uses MinIO S3 for all image storage and uploads. The MinIO instance is hosted at `us-east1.s3.hosting360.ca` with the bucket `liquoronline-ng-staging`.

## Configuration Files

### Server-side Environment Variables

The MinIO configuration is stored in the following environment files:

- `server/.env`
- `server/.env.local`
- `server/.env.production`

These files contain the following MinIO-related variables:

```
MINIO_ACCESS_KEY=liquoronline-ng
MINIO_ACCESS_SECRET=pX6Q9oBI7bsYLikGdyeqnzkSfjk8h5EEU21y9GGb
MINIO_SERVER=us-east1.s3.hosting360.ca
MINIO_BUCKET=liquoronline-ng-staging
MINIO_REGION=us-east-1
```

### Client-side Environment Variables

The client-side configuration is stored in:

- `client/.env`
- `client/.env.local`
- `client/.env.production`

These files contain:

```
VITE_MINIO_ACCESS_KEY=liquoronline-ng
VITE_MINIO_ACCESS_SECRET=pX6Q9oBI7bsYLikGdyeqnzkSfjk8h5EEU21y9GGb
VITE_MINIO_SERVER=us-east1.s3.hosting360.ca
VITE_MINIO_BUCKET=liquoronline-ng-staging
```

## Implementation Details

### Server-side Implementation

1. Added AWS SDK for S3-compatible storage
2. Created upload routes in `server/routes/uploadRoutes.js`
3. Implemented pre-signed URL generation for client-side uploads
4. Added connection testing endpoint

### Client-side Implementation

1. Created `minioUpload.js` utility for uploading to MinIO S3
2. Created `imageHelper.js` with URL conversion utilities
3. Created `updateAssetUrls.js` with helpers for component integration
4. Updated all components with hardcoded image URLs to use MinIO

## URL Conversion

The `convertToMinIOUrl` function in `client/src/utils/imageHelper.js` handles converting the old `ext.same-assets.com` URLs to the new MinIO S3 format.

## Components Updated

The following components have been updated to use MinIO S3:

- `client/src/components/admin/NewProductForm.jsx`
- `client/src/components/home/Hero.jsx`
- `client/src/components/home/Categories.jsx`
- `client/src/components/home/Testimonials.jsx`
- `client/src/data/products.js`

## API Routes

The new API routes for MinIO S3 operations:

- `GET /api/upload/test-connection` - Tests connection to MinIO
- `POST /api/upload/presigned-url` - Generates a pre-signed URL for client uploads

## Usage in Components

For any component that displays images, use the `convertToMinIOUrl` function:

```jsx
import { convertToMinIOUrl } from '../../utils/imageHelper';

// In your component:
<img src={convertToMinIOUrl(imageUrl)} alt="Product" />
```

For new uploads, use the `uploadToMinIO` function:

```jsx
import { uploadToMinIO } from '../../utils/minioUpload';

// In your component:
const handleUpload = async (file) => {
  const imageUrl = await uploadToMinIO(file);
  console.log('Uploaded to:', imageUrl);
}
```

## Testing

You can test the MinIO connection and uploads using:

1. `GET /api/upload/test-connection` endpoint
2. The "Test MinIO S3 Upload" button in the product form 