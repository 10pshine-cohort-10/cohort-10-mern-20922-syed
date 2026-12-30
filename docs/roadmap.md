# Roadmap

The project is delivered as small pull requests, each at most 25 changed files. Work runs on two tracks, server and client, which share no files, so one pull request from each track can be in review at the same time. Within a track, each pull request starts from `main` after the previous one has merged.

Every pull request ships with its own tests. A milestone that would exceed the file limit is split into consecutive pull requests. Requirement IDs refer to [requirements.md](requirements.md).

The core milestones (S1–S4 and C1–C4) are targeted for 4 January 2027. That leaves the last week before the 11 January deadline for SonarQube, the optional features and review feedback.

## Server track

| ID  | Milestone           | Branch                   | Delivers                                                                                                                                               | Requirements   |
| --- | ------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------- |
| S0  | Server setup        | `chore/server-setup`     | Express API skeleton, TypeScript, linting, formatting, tests, CI                                                                                       | E9             |
| S1  | Server foundation   | `feat/server-foundation` | Validated configuration, Pino logger with HTTP request/response logging and request IDs, global error handling, security middleware, graceful shutdown | E1, E4, E5, E6 |
| S2  | Database            | `feat/database`          | MySQL via Docker Compose, connection pool, SQL migrations for users, notes and refresh tokens                                                          | E3, E6         |
| S3  | Authentication API  | `feat/auth-api`          | Register, login, refresh, logout and current-user endpoints; Argon2id hashing; rotating tokens in httpOnly cookies; route protection; auth rate limits | F1, F2, E4, E6 |
| S4  | Notes API           | `feat/notes-api`         | Notes CRUD scoped to the owner, request validation, HTML sanitisation, pagination                                                                      | F2–F4, E1, E6  |
| S5  | Search and transfer | `feat/notes-search`      | Search and filter, export to a file and import from a file                                                                                             | O1, O2         |
| S6  | Real-time updates   | `feat/realtime`          | Socket.IO events so changes appear across a user's open sessions                                                                                       | O3             |

## Client track

| ID  | Milestone          | Branch                   | Delivers                                                                                                | Requirements   |
| --- | ------------------ | ------------------------ | ------------------------------------------------------------------------------------------------------- | -------------- |
| C0  | Client setup       | `chore/client-setup`     | React app skeleton, TypeScript, linting, formatting, tests, CI                                          | E9             |
| C1  | Client foundation  | `feat/client-foundation` | Visual theme and design tokens, layout, routing, API client with silent token refresh, protected routes | E2, E7         |
| C2  | Auth screens       | `feat/auth-screens`      | Sign-up and log-in forms with validation and error states                                               | F1, E7         |
| C3  | Dashboard          | `feat/dashboard`         | Notes list with loading, empty and error states; create and delete actions                              | F3, F5, E7     |
| C4  | Note editor        | `feat/note-editor`       | Rich-text editor with save and cancel                                                                   | F3, F4, F6, E7 |
| C5  | Profile and search | `feat/profile-search`    | Profile screen with logout; search and filter on the dashboard                                          | F7, O1         |
| C6  | Transfer and live  | `feat/client-extras`     | Export and import; live updates from the server                                                         | O2, O3         |

## Project-wide

| ID  | Milestone             | Branch              | Delivers                                                                                          | Requirements |
| --- | --------------------- | ------------------- | ------------------------------------------------------------------------------------------------- | ------------ |
| D0  | Project documentation | `docs/project-docs` | Requirements, architecture, roadmap, contributing guide, pull-request template                    | E9           |
| Q1  | SonarQube             | `chore/sonarqube`   | SonarQube configuration for both packages, coverage import, fixes for reported issues, the report | E8           |
| R1  | Release readiness     | `docs/release`      | Final README, API reference, security review, demo preparation                                    | —            |

## Status

| Milestone       | State     |
| --------------- | --------- |
| S0, C0, D0      | In review |
| Everything else | Planned   |
