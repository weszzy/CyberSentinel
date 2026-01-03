# Stage 1: Build Frontend
FROM node:20-alpine AS frontend_builder
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ .
# Generates the 'dist' folder
RUN npm run build

# Stage 2: Build Backend
FROM rust:1.75-slim-bookworm AS backend_builder
WORKDIR /app/backend
# Cache dependency layer
COPY backend/Cargo.toml backend/Cargo.lock ./
RUN mkdir src && echo "fn main() {}" > src/main.rs
RUN cargo build --release
# Build actual source
COPY backend/src ./src
COPY backend/schema.sql ./
COPY backend/.env* ./
RUN touch src/main.rs
RUN cargo build --release

# Stage 3: Runtime Environment
FROM debian:bookworm-slim
WORKDIR /app

# Install SSL certificates required for Discord/Cloudflare communication
RUN apt-get update && apt-get install -y ca-certificates libssl-dev && rm -rf /var/lib/apt/lists/*

# Copy artifacts from builders
COPY --from=backend_builder /app/backend/target/release/cybersentinel-backend ./cybersentinel
COPY --from=frontend_builder /app/frontend/dist ./dist
COPY backend/schema.sql ./

# Configuration
ENV HOST=0.0.0.0
ENV PORT=3000
EXPOSE 3000

CMD ["./cybersentinel"]