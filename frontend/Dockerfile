# --- Build Stage ---
FROM node:18-alpine AS builder

WORKDIR /app

# Copy dependency files
COPY package*.json ./

# Install all modules
RUN npm install

# Copy source code and config files
COPY . .

# Compile application bundle
RUN npm run build

# --- Production Stage ---
FROM nginx:alpine

# Copy build artifacts to nginx public folder
COPY --from=builder /app/dist /usr/share/nginx/html

# Expose HTTP port
EXPOSE 80

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]
