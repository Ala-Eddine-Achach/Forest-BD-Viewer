# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package.json only to avoid lockfile issues
COPY package.json ./

# Install all dependencies
RUN npm install --legacy-peer-deps

# Copy source code
COPY . .

# Build the application
RUN npm run build

# Production stage
FROM node:20-alpine AS production

WORKDIR /app

# Copy package.json only
COPY package.json ./

# Install production dependencies
RUN npm install --omit=dev --legacy-peer-deps

# Copy built application
COPY --from=builder /app/dist ./dist

# Debug: list integrations
RUN ls -R node_modules/@as-integrations || echo "NOT FOUND"

# Expose port
EXPOSE 4000

# Start the application
CMD ["node", "dist/main"]
