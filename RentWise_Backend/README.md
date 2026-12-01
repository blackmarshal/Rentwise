# RentWise Backend

Production-ready Node.js / Express 5 / MongoDB / Socket.IO API server for RentWise.

## Prerequisites

- Node.js `>= 20.0.0`
- MongoDB Atlas or self-hosted MongoDB instance
- (Optional) Cloudinary account for persistent cloud media storage

## Environment Setup

Copy `.env.example` to `.env` and fill in production values:

```bash
cp .env.example .env
```

Generate strong JWT secrets (minimum 32 characters):

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### Key Production Variables

| Variable | Description | Default |
|---|---|---|
| `NODE_ENV` | Runtime mode (`production` / `development`) | `development` |
| `PORT` | HTTP listen port | `5000` |
| `MONGO_URI` | MongoDB connection string (required in production) | — |
| `ALLOW_LOCAL_DB_FALLBACK` | Allow JSON file fallback if Mongo is unreachable | `false` in prod |
| `SEED_ON_START` | Seed sample data on boot (keep `false` in prod) | `false` in prod |
| `JWT_SECRET` | Access token signing secret (32+ chars in prod) | Required |
| `JWT_REFRESH_SECRET` | Refresh token signing secret | Derived if unset |
| `BASE_URL` | Public HTTPS origin of the API | `http://localhost:5000` |
| `CORS_ORIGINS` | Comma-separated allowed browser origins | Empty (mobile-only in prod) |
| `TRUST_PROXY` | Express `trust proxy` setting behind reverse proxies | `1` in prod |
| `GOOGLE_CLIENT_ID` | OAuth client ID for Google `idToken` verification | — |
| `ALLOW_UNVERIFIED_GOOGLE_AUTH` | Allow unverified Google payload (dev only) | `false` in prod |
| `CLOUDINARY_*` | Optional Cloudinary credentials for media uploads | — |

## Running Locally & in Production

```bash
# Install dependencies
npm ci --omit=dev

# Optional one-time database seed
npm run seed

# Start server
NODE_ENV=production npm start
```

## Docker Deployment

### Full Stack (Backend + MongoDB) with Docker Compose

1. Create `.env.production` from `.env.example` (set strong `JWT_SECRET`, `JWT_REFRESH_SECRET`, and `MONGO_URI=mongodb://mongo:27017/rentwise`).
2. Start the database and backend containers:

```bash
docker compose up -d --build
```

3. Seed initial data once (optional, since `SEED_ON_START=false` in production):

```bash
docker compose exec -T backend npm run seed
```

4. Check service status and logs:

```bash
docker compose ps
docker compose logs -f backend
```

### Standalone Backend Container (with external MongoDB / Atlas)

```bash
docker build -t rentwise-backend .
docker run -d \
  --name rentwise-backend \
  --env-file .env.production \
  -p 5000:5000 \
  rentwise-backend
```

## Health & Readiness Checks

- `GET /api/health` — Returns `200` when operational or `503` when `MAINTENANCE_MODE=true` or database is unavailable.
- `GET /api/health/ready` — Lightweight readiness probe for load balancers, Docker `HEALTHCHECK`, and container orchestrators.

## Production Security Hardening Included

- Helmet security headers, `X-Content-Type-Options: nosniff` on uploads, disabled `x-powered-by`.
- Express `trust proxy` + `express-rate-limit` on `/api`, `/api/auth`, and `/api/media`.
- Strict CORS origin allowlist (`CORS_ORIGINS`) while permitting native mobile requests without an `Origin` header.
- Fail-fast startup validation for `JWT_SECRET` strength and `MONGO_URI` availability in production.
- Authenticated Socket.IO handshakes and room-scoped message delivery.
- Resource ownership enforcement across properties, bookings, agreements, complaints, notifications, and tenants.
- Graceful `SIGTERM` / `SIGINT` shutdown draining HTTP, Socket.IO, and MongoDB connections.
