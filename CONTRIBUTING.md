# Contributing

## Workflow

Work happens in a personal fork and reaches this repository through pull requests into `main`.

1. Keep the fork's `main` in sync with this repository's `main`.
2. Create a short-lived branch from the latest `main`.
3. Make the change together with its tests.
4. Run the checks for the package you changed (see [Local checks](#local-checks)).
5. Push the branch to the fork and open a pull request into `main`, filling in the template.
6. Address review comments with new commits on the same branch.
7. After the merge, sync `main` and rebase any branch that was built on top of the merged one.

## Branches

Branches are named `<type>/<short-description>`, for example `feat/notes-api` or `fix/refresh-token-expiry`.

| Type       | Use for                                        |
| ---------- | ---------------------------------------------- |
| `feat`     | A new capability                               |
| `fix`      | A bug fix                                      |
| `refactor` | A change that neither fixes nor adds behaviour |
| `test`     | Tests only                                     |
| `docs`     | Documentation only                             |
| `chore`    | Tooling, dependencies, configuration           |

## Commits

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/).

```
<type>(<optional scope>): <summary in the imperative mood>
```

```
feat(notes): add pagination to the notes list
fix(auth): reject refresh tokens after logout
chore(server): upgrade express to 5.3
```

Keep each commit to one logical change. Explain the reason in the body when the summary alone does not.

## Pull requests

- One concern per pull request. If the description needs the word "and", consider splitting it.
- At most 25 changed files, lockfile included.
- A server change and a client change go in separate pull requests. The two packages share no files, so both can be in review at once.
- A pull request that depends on an unmerged one waits for it, then is rebased on `main` before it is opened.

## Local checks

Each package is self-contained. Run its checks from inside its folder:

```bash
cd server   # or: cd client
npm ci
npm run format:check && npm run lint && npm run typecheck && npm run test:coverage && npm run build
```

The CI workflow for the package runs the same commands.

## Code conventions

- TypeScript runs in strict mode. Avoid `any`; describe the real shape instead.
- On the server, keep to the layers set out in the [architecture](docs/architecture.md): controllers handle HTTP, services hold rules, repositories access data.
- Wrap `await` calls in controllers in `try`/`catch` and pass the error to `next()`, so the global error handler produces the response.
- Validate every external input at the boundary and scope every query to the authenticated user.
- Never commit secrets. Configuration comes from environment variables, and `.env` files stay out of version control.
- New behaviour comes with tests.
