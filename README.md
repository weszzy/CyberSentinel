# CyberSentinel

![Discord Buildathon 2025](https://img.shields.io/badge/Discord%20Buildathon-2025-7289DA?style=flat-square)
![Rust](https://img.shields.io/badge/Rust-stable-orange?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-4.x-blue?style=flat-square)
![Vite](https://img.shields.io/badge/Vite-^5.0-brightgreen?style=flat-square)
![Docker](https://img.shields.io/badge/Docker-enabled-blue?style=flat-square)
![License](https://img.shields.io/badge/License--see_LICENSE-lightgrey?style=flat-square)

> **Enterprise-grade Cybersecurity Intelligence & Visualization for Discord.**

CyberSentinel is a developer-focused security dashboard that combines a Rust backend service with a Vite + React frontend to visualize and track security events in near real-time. The project includes a database schema, a bot integration, and a responsive threat map UI component for situational awareness and alerting. 

Built for the Discord Buildathon 2025.

## Table of Contents
- [What the project does](#what-the-project-does)
- [Why it’s useful](#why-its-useful)
- [Stack](#stack)
- [Get started](#get-started)
  - [Prerequisites](#prerequisites)
  - [Run with Docker Compose (recommended)](#run-with-docker-compose-recommended)
  - [Run locally (backend/frontend separately)](#run-locally-backendfrontend-separately)
- [Developer notes](#developer-notes)
- [Where to get help](#where-to-get-help)
- [Maintainers & contributing](#maintainers--contributing)
- [License](#license)

## What the project does

CyberSentinel provides a backend service that ingests and stores security events and a frontend dashboard that visualizes those events on an interactive threat map. It also includes a small automation/bot component used for alerting or integrations.

Key capabilities (overview):
- Real-time event ingestion and persistence (Rust backend)
- Interactive map-based visualization (React + Vite frontend)
- Database schema to store events and metadata (`backend/schema.sql`)
- Bot / automation hooks (`backend/src/bot.rs`)

## Why it’s useful

- Consolidates security events for correlation and visualization.
- Lightweight stack suitable for self-hosting or containerized deployment.
- Clear separation of concerns: a high-performance Rust backend and a modern frontend stack.

## Stack

- Backend: Rust (Cargo) — service code in `backend/src`
- Database: SQL schema in `backend/schema.sql` (choose your DB per the schema)
- Frontend: TypeScript, React, Vite — code in `frontend/`
- Containerization: `Dockerfile` and `docker-compose.yml`

## Get started

### Prerequisites

- Rust toolchain (stable) and `cargo`
- Node.js (16+), `npm` or `pnpm`
- Docker & Docker Compose (for containerized local runs)

### Run with Docker Compose (recommended)

This repository includes a `docker-compose.yml` to run the backend, frontend, and any required services together.

Build and start everything:

```bash
docker-compose up --build
```

Bring the stack down:

```bash
docker-compose down
```

The compose file exposes the services required to run the app locally. Check the service definitions in `docker-compose.yml` for port mappings and environment variables.

### Run locally (backend/frontend separately)

Backend (development):

```bash
cd backend
cargo run
```

Frontend (development):

```bash
cd frontend
npm install
npm run dev
```

Notes:
- The backend uses the SQL schema at `backend/schema.sql`. Apply it to your database when running the service locally.
- The frontend assumes an API endpoint for the backend — set the appropriate `API`/`BASE` environment variable or update the frontend config as needed.

## Developer notes

- Backend entry points: see `backend/src/main.rs` and `backend/src/bot.rs` for server and bot logic.
- Database helper code: `backend/src/database.rs`.
- Frontend components live under `frontend/src/` (for example `frontend/src/components/ThreatMap.tsx`).
- Tests: run `cargo test` in `backend` and `npm test` (if configured) in `frontend`.

## Demo / Screenshots

> Soon.

---
