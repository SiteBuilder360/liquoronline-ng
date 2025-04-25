# Use an official Node.js runtime as a parent image
FROM node:22-alpine

# Set the working directory in the container
WORKDIR /app

# Copy application code
COPY . .

# Remove existing node_modules and package-lock.json
RUN rm -rf node_modules package-lock.json

# Install all dependencies (including devDependencies)
RUN npm install

# Build the client for production
# RUN npm run build

# Start the client (Vite development server)
CMD ["npm", "run", "dev"]