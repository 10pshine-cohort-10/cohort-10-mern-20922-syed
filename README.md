# Notes App

Cohort 10 — MERN (NodeJS + ReactJS) assignment for Syed Amaan Ali Haider.

A full-stack notes application. Each user signs in to a private workspace where they can create, edit and delete rich-text notes.

> **Status: project setup.** The API skeleton, its tooling and its CI workflow are in place. The client and the features follow in separate pull requests.

## Tech stack

| Area         | Technology                              |
| ------------ | --------------------------------------- |
| Server       | Node.js 24, Express 5, TypeScript       |
| Client       | React 19, TypeScript, Vite              |
| Database     | MySQL 8                                 |
| Logging      | Pino                                    |
| Testing      | Mocha and Chai (server), Jest (client)  |
| Code quality | ESLint, Prettier, SonarQube, CodeRabbit |

## Repository layout

```
├── server/      REST API
└── .github/     CI workflows
```

Each application folder is a self-contained npm package with its own dependencies, scripts and CI workflow.

## Getting started

**Prerequisite:** Node.js 24 or newer. With nvm, run `nvm use` in the repository root.

### Server

```bash
cd server
npm install
npm run dev
```

The API listens on http://localhost:4000. Check it with `GET /api/v1/health`.

## Scripts

Run these inside `server/`.

| Command                 | Purpose                                      |
| ----------------------- | -------------------------------------------- |
| `npm run dev`           | Start the API and restart it on file changes |
| `npm run build`         | Compile TypeScript to `dist/`                |
| `npm start`             | Run the compiled build                       |
| `npm test`              | Run the test suite                           |
| `npm run test:coverage` | Run the tests and write a coverage report    |
| `npm run lint`          | Lint the source and tests                    |
| `npm run typecheck`     | Type-check without emitting files            |
| `npm run format`        | Format every file with Prettier              |
