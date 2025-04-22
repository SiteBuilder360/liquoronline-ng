# Use an official Node.js runtime as a parent image
# Using Alpine Linux for a smaller image size
FROM node:22-alpine

# Set the working directory in the container
WORKDIR /app/server

# Copy package.json and package-lock.json (if available)
# Copy only these files first to leverage Docker cache for dependencies
COPY package*.json ./

# Install only production dependencies
RUN npm ci --only=production

# Copy the rest of the server application code
COPY . .

# Create the temp directory needed for uploads
RUN mkdir -p temp

# Make port 5000 available to the world outside this container
# Assuming the server runs on port 5000 based on README examples
# Use an ARG and ENV to make the port configurable if needed
ARG PORT=5000
ENV PORT=${PORT}
EXPOSE ${PORT}

# Define the command to run the application
# This assumes your package.json has a "start" script like "node index.js"
CMD [ "npm", "start" ]
