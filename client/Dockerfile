# Use an official Node.js runtime as a parent image
FROM node:22-alpine

# Set the working directory in the container
WORKDIR /app

# Copy package.json and package-lock.json (if available)
COPY package*.json ./

# Install all dependencies (including devDependencies)
RUN npm install

# Remove ARM64-specific optional dependencies
RUN rm -rf node_modules/@rollup/rollup-linux-arm64-musl

# Copy the rest of the client application code
COPY . .

# Build the client for production
RUN npm run build

# Serve the production build using a static file server
CMD ["npx", "serve", "-s", "dist"]