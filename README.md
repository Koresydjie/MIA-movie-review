# Mia Cinema Review

A Docker-first movie review application. Sign in, search the OMDb catalog, open a movie's detail page, and save your own 1-10 score for it. Vue 3 (Options API) on the frontend, Express + TypeScript on the backend, PostgreSQL for persistence, JWT for authentication, and OMDb as the external movie data source.

## What This App Does

- **Login** — JWT-authenticated sign-in with a seeded development account. Protected routes redirect to login when a session is missing or has expired.
- **Movie list** — debounced search against the OMDb catalog, paginated poster grid, with loading, empty, and error states.
- **Movie detail** — metadata, synopsis, third-party ratings, and a personal 1-10 score you can set and update. Your score is stored in this app's own database and is private to your account.

Only your own review scores are persisted locally; full OMDb catalog data is never cached or stored.

## Quick Start (Docker)

1. Copy `.env.example` to `.env` and fill in `JWT_SECRET` (32+ random characters) and `OMDB_API_KEY` (free key at https://www.omdbapi.com/apikey.aspx).
2. Start the stack:

   ```bash
   docker compose up --build
   ```

   That's the whole setup. The backend container applies database migrations and seeds the development users automatically on startup before it accepts requests — no separate `exec` step needed. It's safe to stop and restart the stack (or rebuild it) as many times as you like; both steps are idempotent.

3. Open the app:

   - Frontend: http://localhost:5173
   - Backend health check: http://localhost:4000/api/health

4. Sign in with a seeded demo account (see [Development Demo Users](#development-demo-users)).

Postgres data persists in a named Docker volume across restarts and rebuilds. To start from a completely empty database, remove the volume first: `docker compose down -v`.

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
| `JWT_SECRET` | JWT signing secret; must be at least 32 characters and not the placeholder value |
| `JWT_EXPIRES_IN` | JWT expiry duration, default `1h` |
| `OMDB_API_KEY` | OMDb API key used server-side to search and fetch movie data |
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | Database container settings |
| `DATABASE_URL` | Prisma/PostgreSQL connection string used by the backend |

## Development Demo Users

Seeded by `prisma db seed`, for local development and evaluation only:

- `demo@example.com` / `password123`
- `reviewer@example.com` / `password123`

Do not use these credentials outside local development or reviewer demos.

## Repository Layout

```text
.
|-- backend/
|-- frontend/
|-- docs/
|-- docker-compose.yml
|-- .env.example
|-- .gitignore
`-- README.md
```

### Backend (`backend/`)

```text
backend/
|-- prisma/
|   |-- migrations/
|   |-- schema.prisma
|   `-- seed.ts
|-- src/
|   |-- config/
|   |-- lib/
|   |-- middlewares/
|   |-- modules/
|   |   |-- auth/
|   |   |-- health/
|   |   |-- movies/
|   |   `-- reviews/
|   `-- utils/
|-- Dockerfile
|-- package.json
`-- tsconfig.json
```

Every module (`auth`, `health`, `movies`, `reviews`) follows the same layering: `*.routes.ts` -> `*.controller.ts` -> `*.service.ts`, with request validation in `*.schemas.ts`. All success responses go through `utils/api-response.ts`'s `sendSuccess`, which applies the shared response envelope and the `X-Test-Header: ayylmao` header. Error responses are `{ "error": string }` with no success header.

### Frontend (`frontend/`)

Vue 3 + Vite + Vue Router + Axios, written in classic Options API style. Pages live in `src/pages/`, shared layouts in `src/layouts/`, API clients in `src/services/`, and session state in `src/store/session.js`. Styles are centralized in `src/assets/styles/` (no per-component `<style>` blocks) using a dark, editorial cinema design system with WCAG AA contrast, 44px minimum interactive targets, and `prefers-reduced-motion` support.

## Local (Non-Docker) Verification

Backend, from `backend/`:

```bash
npm install
npm test
npm run build
npm run prisma:validate
npm run prisma:generate
```

Frontend, from `frontend/`:

```bash
npm install
npm test
npm run build
```

### Prisma Commands

Run from `backend/`:

```bash
npm run prisma:validate
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

The `movie_reviews.score` range is additionally enforced at the database level by the initial migration's `CHECK ("score" BETWEEN 1 AND 10)`.

## API Contracts

All endpoints below except `GET /api/health` and `POST /api/auth/login` require `Authorization: Bearer <token>`. Every successful response includes `X-Test-Header: ayylmao`.

### Health

`GET /api/health`

```json
{
  "success": true,
  "message": "Backend health check succeeded.",
  "data": {
    "service": "movie-review-backend",
    "status": "ok",
    "timestamp": "2026-08-16T00:00:00.000Z"
  }
}
```

### Auth

`POST /api/auth/login`

```json
{
  "email": "demo@example.com",
  "password": "password123"
}
```

```json
{
  "success": true,
  "message": "Login succeeded.",
  "data": {
    "token": "jwt-access-token",
    "user": {
      "id": "uuid",
      "email": "demo@example.com",
      "fullName": "Demo User"
    }
  }
}
```

`GET /api/auth/me` returns the authenticated user for a valid bearer token. Missing, invalid, or expired tokens return `401`:

```json
{ "error": "Authentication token is required." }
```

```json
{ "error": "Authentication token is invalid or expired." }
```

### Movies

Both endpoints proxy the OMDb API; OMDb payloads are never persisted.

`GET /api/movies?search=batman&page=1`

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

`search` is required (`400` if missing); a search with no OMDb matches returns `200` with an empty `results` array.

`GET /api/movies/:imdbId`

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

`imdbId` must match `tt\d{6,8}` (`400` otherwise); an unknown but well-formed id returns `404` with `{ "error": "Movie not found." }`.

### Reviews

Both endpoints operate only on the signed-in user's own score for the given `imdbId`.

`GET /api/reviews/:imdbId/me`

```json
{
  "success": true,
  "message": "Review score fetched successfully.",
  "data": { "score": 8 }
}
```

`data.score` is `null` if the user has not scored that movie yet.

`PUT /api/reviews/:imdbId`

```json
{ "score": 8 }
```

```json
{
  "success": true,
  "message": "Review score saved successfully.",
  "data": { "score": 8 }
}
```

`score` must be an integer from `1` to `10` (`400` with `{ "error": "Score must be an integer from 1 to 10." }` otherwise); `imdbId` must match `tt\d{6,8}` (`400` with `{ "error": "Invalid movie identifier." }` otherwise).

## HTML Metadata

`frontend/index.html` includes `<meta name="x-test-meta" content="ayylmao" />`. Each route also sets its own `document.title` via `frontend/src/router/index.js`.
