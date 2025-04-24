# Use an official Node.js runtime as a parent image
FROM node:22-alpine

# Set the working directory in the container
WORKDIR /app

# Copy the rest of the client application code
COPY . .

# Install all dependencies (including devDependencies)
RUN npm install

# Build the client for production
# RUN npm run build

# Start the client (Vite development server)
CMD ["npm", "run", "dev"]