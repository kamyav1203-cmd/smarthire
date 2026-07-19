# Use stable lightweight Node image
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy dependency files
COPY package*.json ./

# Install production dependencies
RUN npm install --only=production

# Copy local code into container
COPY . .

# Expose backend service port
EXPOSE 5000

# Start Express server
CMD ["npm", "start"]
