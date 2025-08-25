# frontend/Dockerfile

# ---------- Build stage ----------
FROM node:20-alpine AS build
WORKDIR /app

# Pass API base at build time if you need to override (Vite bakes env at build)
# docker build --build-arg VITE_API_BASE=http://backend:8080 -t activity-frontend .
ARG VITE_API_BASE=http://localhost:8080
ENV VITE_API_BASE=${VITE_API_BASE}

COPY package.json package-lock.json* ./
RUN npm ci --omit=dev

COPY . .
RUN npm run build

# ---------- Runtime stage ----------
FROM nginx:1.27-alpine

# Copy built assets
COPY --from=build /app/dist /usr/share/nginx/html

# Minimal SPA config (fallback to index.html)
RUN printf '%s\n' \
  'server {' \
  '  listen 80;' \
  '  server_name _;' \
  '  root /usr/share/nginx/html;' \
  '  index index.html;' \
  '  location / {' \
  '    try_files $uri /index.html;' \
  '  }' \
  '  location /assets/ {' \
  '    try_files $uri =404;' \
  '  }' \
  '  gzip on;' \
  '  gzip_types text/plain application/javascript text/css application/json image/svg+xml;' \
  '}' > /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
