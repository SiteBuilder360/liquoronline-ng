# Use an official Node.js runtime as a parent image
# Consider pinning the image to a specific digest for better reproducibility, e.g., node:22-alpine@sha256:...
FROM node:22-alpine

# Set the working directory in the container
WORKDIR /app

# Copy application code
COPY . .

# remove existing node_modules and package-lock.json
RUN rm -rf node_modules package-lock.json

# Install all dependencies (including devDependencies) and nodemon globally
RUN npm install && npm install -g nodemon

# Build the client for production
# RUN npm run build

# Start the client (Vite development server)
CMD ["npm", "run", "dev"]