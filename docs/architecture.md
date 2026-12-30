# Architecture

This document describes the target design of the Notes App. It is implemented one pull request at a time; the [roadmap](roadmap.md) records what is in place.

## Overview

```
Browser ── React SPA ──▶ /api/v1 ── Express REST API ──▶ MySQL
            (client/)               (server/)
```

The client and the API are served from the same origin (a dev-server proxy locally, a reverse proxy in production). Authentication cookies are therefore first-party and never cross a site boundary.

## Repository layout

The repository holds two self-contained npm packages. Each has its own dependencies, lint and format configuration, test runner and CI workflow, and there is no shared root package. A server change and a client change therefore never touch the same files, and the two can be reviewed, merged and deployed independently.

```
├── client/      React single-page application
├── server/      REST API
├── docs/        Requirements, architecture, roadmap
└── .github/     One CI workflow per package, pull-request template
```

## Backend

### Structure

Code is grouped by business domain. Each module owns its routes, controller, service, data access and validation schemas, so a feature can be read, tested and changed in one place.

```
server/
├── src/
│   ├── server.ts        Process entry: starts the HTTP server, handles shutdown
│   ├── app.ts           Express app factory: middleware order, routers, error handling
│   ├── config/          Validated environment config and logger
│   ├── middleware/      Cross-cutting HTTP concerns: authentication, validation, rate limits, errors
│   ├── modules/
│   │   ├── auth/        routes · controller · service · schemas · token handling
│   │   ├── users/       repository · service · types
│   │   ├── notes/       routes · controller · service · repository · schemas
│   │   └── health/
│   ├── routes/          Mounts module routers under /api/v1
│   ├── database/        MySQL connection pool, versioned SQL migrations, seed data
│   └── shared/          Framework-independent helpers: error classes, response helpers, types
└── tests/
    ├── unit/            Mirrors src/; collaborators are stubbed
    └── integration/     HTTP-level tests through the Express app
```

### Layers

A request passes through four layers. Each layer depends only on the one below it.

| Layer      | Responsibility                                                   | Must not                              |
| ---------- | ---------------------------------------------------------------- | ------------------------------------- |
| Route      | Declares the path, middleware chain and handler                  | Contain logic                         |
| Controller | Reads validated input, calls a service, shapes the HTTP response | Query the database or hold rules      |
| Service    | Business rules and authorisation decisions                       | Know about `req`, `res` or HTTP codes |
| Repository | The only code that runs SQL                                      | Contain business rules                |

Services signal failure by throwing typed errors (`NotFoundError`, `ConflictError`, `UnauthorizedError`, …). They never return status codes. Each async controller wraps its work in `try`/`catch` and passes the error to `next()`, and one error-handling middleware converts errors into responses. Controllers therefore never build error responses themselves.

### Request lifecycle

```
request ID → HTTP logging → security headers → CORS → rate limit → body parsing
→ authentication → validation → controller → service → repository
→ 404 handler → error handler
```

### Error handling

- Operational errors extend one `AppError` base class that carries an HTTP status and a stable machine-readable code.
- The global handler logs every error with its request ID. Operational errors return their own message; unexpected errors return a generic 500 and never expose stack traces or internals.
- Unhandled rejections and uncaught exceptions are logged, then the process shuts down cleanly.

### Logging

Pino writes structured JSON logs. Every request and response is logged with method, path, status, duration and request ID. Security-relevant activity (registration, login success and failure, logout, token refresh, note create/update/delete) is logged with the user ID. Passwords, cookies, tokens and authorisation headers are redacted at the logger level.

## API conventions

- Base path `/api/v1`; JSON request and response bodies.
- Success: `{ "success": true, "data": … }`, with `meta` for pagination.
- Failure: `{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "…", "details": […] }, "requestId": "…" }`.
- Status codes carry meaning: 200, 201, 204, 400, 401, 403, 404, 409, 422, 429, 500.

| Method | Path             | Purpose                           | Auth     |
| ------ | ---------------- | --------------------------------- | -------- |
| GET    | `/health`        | Liveness check                    | Public   |
| POST   | `/auth/register` | Create an account                 | Public   |
| POST   | `/auth/login`    | Start a session                   | Public   |
| POST   | `/auth/refresh`  | Rotate tokens                     | Cookie   |
| POST   | `/auth/logout`   | End the session                   | Required |
| GET    | `/auth/me`       | Current user                      | Required |
| GET    | `/notes`         | List the user's notes (paginated) | Required |
| POST   | `/notes`         | Create a note                     | Required |
| GET    | `/notes/:id`     | Read one note                     | Required |
| PATCH  | `/notes/:id`     | Update a note                     | Required |
| DELETE | `/notes/:id`     | Delete a note                     | Required |

## Data model

| Table            | Columns                                                                                            | Notes                                                  |
| ---------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| `users`          | `id`, `name`, `email`, `password_hash`, timestamps                                                 | `email` unique                                         |
| `notes`          | `id`, `user_id`, `title`, `content`, timestamps                                                    | FK to `users` with cascade delete; index on `user_id`  |
| `refresh_tokens` | `id`, `user_id`, `token_hash`, `family_id`, `expires_at`, `revoked_at`, `user_agent`, `created_at` | `token_hash` unique; FK to `users` with cascade delete |

Primary keys are UUIDs so identifiers cannot be enumerated. The API talks to MySQL directly through the `mysql2` driver, with no ORM in between: the schema is written as plain SQL and changes only through versioned migration files, applied in order and recorded in the database.

## Authentication and sessions

- **Passwords** are hashed with Argon2id.
- **Access token**: a signed JWT valid for 15 minutes, sent in an `HttpOnly`, `Secure`, `SameSite=Strict` cookie.
- **Refresh token**: a random 256-bit value valid for 7 days, in an `HttpOnly`, `Secure`, `SameSite=Strict` cookie scoped to the auth routes. Only its SHA-256 hash is stored.
- **Rotation**: every refresh issues a new token pair and revokes the old refresh token. Presenting a revoked token revokes its whole token family, which cuts off a stolen token.
- **Logout** revokes the refresh token and clears both cookies.
- **Client**: JavaScript never sees a token. On a 401 the API client refreshes once and retries the original request; if the refresh fails the user is returned to the login screen.

## Security controls

| Risk                         | Control                                                                                                        |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Token theft through XSS      | Tokens live only in `HttpOnly` cookies; a content security policy is set                                       |
| Stored XSS in rich text      | Note HTML is sanitised on the server against an allow-list before it is stored; the client sanitises on render |
| CSRF                         | `SameSite=Strict` cookies, same-origin deployment, `Origin` check on state-changing requests, JSON-only bodies |
| Broken access control        | Every notes query is filtered by the authenticated user's ID; a note owned by someone else returns 404         |
| Injection                    | Every query is a prepared statement with bound parameters; SQL is never built from user input                  |
| Malformed or oversized input | Schema validation on every body, query and path parameter; unknown fields rejected; body size limits           |
| Brute force and abuse        | Global rate limit, stricter limits on auth routes                                                              |
| Account enumeration          | Identical responses for unknown email and wrong password                                                       |
| Information leakage          | Generic 500 responses, no stack traces, security headers, redacted logs                                        |
| Secrets exposure             | Configuration from environment variables, validated at startup; `.env` files are never committed               |
| Vulnerable dependencies      | Lockfile installs and a dependency audit in CI                                                                 |

## Frontend

```
client/
└── src/
    ├── main.tsx         Entry point
    ├── app/             App shell: providers, router, route guards
    ├── features/        One folder per domain: pages, components, hooks, API calls
    │   ├── auth/
    │   ├── notes/
    │   └── profile/
    ├── components/      Shared presentational components
    ├── lib/             API client and query client
    ├── hooks/           Shared hooks
    ├── styles/          Design tokens and global styles
    └── test/            Jest setup and test utilities
```

- Server state (notes, current user) is fetched and cached through a query library. Local UI state stays in components.
- Routes are split into public (log in, sign up) and protected (dashboard, editor, profile). A guard redirects unauthenticated users.
- Forms are validated on the client for feedback and again on the server for enforcement.

## Testing

| Scope              | Tools                       | What is covered                                                         |
| ------------------ | --------------------------- | ----------------------------------------------------------------------- |
| Server unit        | Mocha, Chai, Sinon          | Controllers, services and repositories in isolation                     |
| Server integration | Mocha, Chai, Supertest      | Routes through the full middleware chain, including auth and validation |
| Client unit        | Jest, React Testing Library | Components, hooks and the API client                                    |

Coverage is produced by both packages as LCOV and imported into SonarQube.

## Quality gates

A change reaches `main` only through a pull request. The package CI workflow must pass (formatting, linting, type-checking, tests, build and a dependency audit), CodeRabbit reviews the diff, and the mentor approves and merges.
