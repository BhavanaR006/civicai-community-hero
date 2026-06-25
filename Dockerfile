# Use Node.js 20 slim as base
FROM node:20-slim

# Install build tools needed for sqlite3 native module compilation
RUN apt-get update && apt-get install -y python3 make g++ && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm ci

# Copy source code
COPY . .

# Build the frontend (Vite) and bundle the server (esbuild)
RUN npm run build

# Set production environment
ENV NODE_ENV=production

# Cloud Run injects PORT env var; default to 3000 for local testing
EXPOSE 3000

# Start the production server
CMD ["npm", "start"]
