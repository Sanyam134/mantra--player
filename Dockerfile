# --- Stage 1: Build ---
FROM node:20-slim AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install --include=dev
COPY . .
# No build step needed for this specific JS project, but this is where it would go

# --- Stage 2: Production ---
FROM node:20-slim
WORKDIR /app
# Only copy necessary files
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/server ./server
COPY --from=builder /app/node_modules ./node_modules

EXPOSE 3000
ENV NODE_ENV=production
CMD ["node", "server/index.js"]
