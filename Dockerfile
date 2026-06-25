# Use Node.js 20 (full image, not slim) for glibc compatibility with sqlite3
FROM node:20

# Install build tools needed for sqlite3 native module compilation
RUN apt-get update && apt-get install -y python3 make g++ && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy package files and install dependencies (rebuilds native modules for linux)
COPY package*.json ./
RUN npm ci --build-from-source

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
