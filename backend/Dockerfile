# backend/Dockerfile
FROM node:20-alpine

# Set working dir
WORKDIR /app

# Environment
ENV NODE_ENV=production \
    PORT=8080 \
    UPLOAD_DIR=/app/uploads

# Install deps first (better layer caching)
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev

# Copy source
COPY src ./src

# Prepare uploads dir and fix perms
RUN mkdir -p "$UPLOAD_DIR" && chown -R node:node /app

# Run as non-root
USER node

# Expose API port
EXPOSE 8080

# Start the server
CMD ["node", "src/server.js"]
