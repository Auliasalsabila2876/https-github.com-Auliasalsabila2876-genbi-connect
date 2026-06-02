# Use Official Node.js LTS release image
FROM node:18-alpine AS builder

WORKDIR /app

# Copy dependency manifests
COPY package*.json ./

# Install standard dependencies
RUN npm ci

# Copy full application codebase 
COPY . .

# Run production compilation of client files and server.ts bundling via esbuild
RUN NODE_ENV=production npm run build

# Stage 2: Production lean runtime environment
FROM node:18-alpine

WORKDIR /app

# Install production-only native dependencies
COPY package*.json ./
RUN npm ci --only=production

# Copy compiled artifacts from the builder container
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/database.json ./database.json

# Declare standard environment variables
ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

# Start compiled CommonJS server 
CMD ["node", "dist/server.cjs"]
