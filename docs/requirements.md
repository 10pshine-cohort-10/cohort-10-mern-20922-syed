# Requirements

This document restates the 10Pearls Shine brief for the Notes App and records which milestone delivers each requirement. Milestone IDs refer to the [roadmap](roadmap.md): `S` for the server track, `C` for the client track.

## Functional requirements

| ID  | Requirement                                                                       | Milestones |
| --- | --------------------------------------------------------------------------------- | ---------- |
| F1  | Users can sign up, log in and log out                                             | S3, C2     |
| F2  | Notes belong to the authenticated user; nobody can read or change another's notes | S3, S4     |
| F3  | Users can create, edit and delete notes                                           | S4, C3, C4 |
| F4  | Notes support rich-text editing                                                   | S4, C4     |
| F5  | A dashboard lists the user's notes and leads to the note editor                   | C3         |
| F6  | A note editor with save and cancel that returns to the dashboard                  | C4         |
| F7  | A profile screen with user details and a logout button (optional in the brief)    | C5         |

## Engineering requirements

| ID  | Requirement                                                                                     | Milestones |
| --- | ----------------------------------------------------------------------------------------------- | ---------- |
| E1  | Node.js backend exposing create, read, update and delete APIs                                   | S1, S4     |
| E2  | React frontend that is interactive and responsive                                               | C1–C5      |
| E3  | MySQL database with a designed schema for users, notes and related data                         | S2         |
| E4  | Pino logging of important events, errors, HTTP requests and responses, and user activity        | S1, S3, S4 |
| E5  | Global exception-handling middleware with meaningful error messages; exceptions logged via Pino | S1         |
| E6  | Backend unit tests in Mocha and Chai covering controllers, services and data access             | S1–S4      |
| E7  | Frontend unit tests in Jest                                                                     | C1–C4      |
| E8  | SonarQube analysis with rules configured for JavaScript and TypeScript                          | Q1         |
| E9  | Git version control with a branching and merging strategy                                       | S0, C0, D0 |

## Optional features

| ID  | Requirement                                   | Milestones |
| --- | --------------------------------------------- | ---------- |
| O1  | Search and filter notes                       | S5, C5     |
| O2  | Export notes to a file and import from a file | S5, C6     |
| O3  | Real-time updates using Socket.IO             | S6, C6     |

## Screens

1. **Sign up / Log in** — registration and login forms; a successful login redirects to the dashboard.
2. **Dashboard** — the user's notes and a button to create a new one; selecting a note opens the editor.
3. **Note editor** — rich-text editor with save and cancel; both return to the dashboard.
4. **User profile** (optional) — user details and a logout button.

## Interpretation of the brief

- The stack list names MySQL, while other passages mention PostgreSQL and MongoDB. This project uses MySQL.
- The optional features refer to "tasks". They are read as applying to notes.
