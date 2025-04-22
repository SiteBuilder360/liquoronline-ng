# Use an official Node.js runtime as a parent image
# Using Alpine Linux for a smaller image size
FROM node:22-alpine

# Set the working directory in the container
WORKDIR /app/client

# Copy package.json and package-lock.json (if available)
# Copy only these files first to leverage Docker cache for dependencies
COPY package*.json ./

# Install ALL dependencies (including devDependencies needed for 'npm run dev')
RUN npm install 
# Or use 'npm ci' if you prefer strict installs based on package-lock.json
# RUN npm ci

# Copy the rest of the client application code
COPY . .

# No need for temp directory here unless client specifically uses it

# Make port 3000 available (Vite default, matches docker-compose)
ARG PORT=3000
ENV PORT=${PORT}
EXPOSE ${PORT}

# Default command is handled by docker-compose.yml, but can be set for clarity
# CMD [ "npm", "run", "dev" ] 
# Note: The command in docker-compose.yml overrides this CMD