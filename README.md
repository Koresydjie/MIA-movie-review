# Mia Cinema Review

Movie review app. Vue 3 frontend, Express + TypeScript backend, PostgreSQL database, JWT auth, OMDb as the movie data source.

## Features

- Login: JWT sign-in with a seeded demo account. Protected routes redirect to login when the session is missing or expired.
- Movie list: debounced OMDb search with a paginated poster grid.
- Movie detail: metadata, ratings, and your own 1 to 10 score, stored in this app's own database.

Only your review scores are stored locally. OMDb catalog data is never cached.

## Quick Start (Docker)

1. Copy `.env.example` to `.env`. Fill in `JWT_SECRET` (32+ characters) and `OMDB_API_KEY` (free key at https://www.omdbapi.com/apikey.aspx).
2. Run:

   ```bash
   docker compose up --build
   ```

   Migrations and seed data run automatically on startup. Safe to stop, restart, or rebuild.

3. Open:
   - Frontend: http://localhost:5173
   - Backend health check: http://localhost:4000/api/health

4. Sign in with a demo account (see below).

Postgres data persists in a named volume across restarts. To reset it: `docker compose down -v`.

## Environment Variables

Copy `.env.example` to `.env` before starting the stack. `docker compose` fails fast if `JWT_SECRET` or `OMDB_API_KEY` are left at their placeholder values.

| Variable | Purpose |
| --- | --- |
| `NODE_ENV` | Backend runtime mode |
| `BACKEND_PORT` | Backend host and container port |
| `FRONTEND_PORT` | Frontend host port |
| `POSTGRES_PORT` | PostgreSQL host port |
| `FRONTEND_ORIGINS` | Comma-separated browser origins allowed by backend CORS |
| `BACKEND_SERVICE_NAME` | Service label returned by `GET /api/health` |
| `JWT_SECRET` | JWT signing secret, at least 32 characters |
| `JWT_EXPIRES_IN` | JWT expiry duration, default `1h` |
| `OMDB_API_KEY` | OMDb API key used server-side to search and fetch movie data |
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | Database container settings |
| `DATABASE_URL` | Prisma/PostgreSQL connection string used by the backend |

## Demo Users

Seeded by `prisma db seed`, for local development and evaluation only:

- `demo@example.com` / `password123`
- `reviewer@example.com` / `password123`

## Project Structure

- `backend/`: Express + TypeScript API. Prisma schema, migrations, and seed script live in `backend/prisma/`.
- `frontend/`: Vue 3 + Vite app. Pages in `src/pages/`, layouts in `src/layouts/`, API clients in `src/services/`.
- `docker-compose.yml`: frontend, backend, and Postgres services.

Backend modules (`auth`, `health`, `movies`, `reviews`) follow the same layout: `routes -> controller -> service`, with request validation in `schemas`. All success responses go through `sendSuccess()` in `utils/api-response.ts`, which applies the shared response envelope and the `X-Test-Header: ayylmao` header.

## Local Verification (No Docker)

Backend, from `backend/`:

```bash
npm install
npm test
npm run build
```

Frontend, from `frontend/`:

```bash
npm install
npm test
npm run build
```

## API

All endpoints except `GET /api/health` and `POST /api/auth/login` require `Authorization: Bearer <token>`. Every successful response includes `X-Test-Header: ayylmao`.

### `POST /api/auth/login`

```json
{ "email": "demo@example.com", "password": "password123" }
```

```json
{
  "success": true,
  "message": "Login succeeded.",
  "data": {
    "token": "jwt-access-token",
    "user": { "id": "uuid", "email": "demo@example.com", "fullName": "Demo User" }
  }
}
```

`GET /api/auth/me` returns the authenticated user for a valid bearer token. Missing, invalid, or expired tokens return `401`.

### `GET /api/movies?search=batman&page=1`

Proxies the OMDb API; results are never persisted.

```json
{
  "success": true,
  "message": "Movies fetched successfully.",
  "data": {
    "results": [
      { "imdbId": "tt0372784", "title": "Batman Begins", "year": "2005", "type": "movie", "poster": "https://..." }
    ],
    "page": 1,
    "totalResults": 529
  }
}
```

`search` is required (`400` if missing). A search with no matches returns `200` with an empty `results` array.

### `GET /api/movies/:imdbId`

```json
{
  "success": true,
  "message": "Movie detail fetched successfully.",
  "data": {
    "movie": {
      "imdbId": "tt0372784",
      "title": "Batman Begins",
      "year": "2005",
      "type": "movie",
      "poster": "https://...",
      "rated": "PG-13",
      "runtime": "140 min",
      "genre": "Action, Crime, Drama",
      "director": "Christopher Nolan",
      "actors": "Christian Bale, Michael Caine, Ken Watanabe",
      "plot": "...",
      "imdbRating": "8.2",
      "ratings": [{ "source": "Internet Movie Database", "value": "8.2/10" }],
      "boxOffice": "$206,863,479"
    }
  }
}
```

`imdbId` must match `tt\d{6,8}` (`400` otherwise). An unknown but well formed id returns `404`.

### `GET /api/reviews/:imdbId/me`

Returns the signed-in user's own score for the movie. `data.score` is `null` if not yet scored.

```json
{ "success": true, "message": "Review score fetched successfully.", "data": { "score": 8 } }
```

### `PUT /api/reviews/:imdbId`

```json
{ "score": 8 }
```

```json
{ "success": true, "message": "Review score saved successfully.", "data": { "score": 8 } }
```

`score` must be an integer from `1` to `10` (`400` otherwise).

## HTML Metadata

`frontend/index.html` includes `<meta name="x-test-meta" content="ayylmao" />`. Each route also sets its own `document.title` via `frontend/src/router/index.js`.
