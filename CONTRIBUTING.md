# Contributing to MoneyMap

MoneyMap uses FIN ticket keys to connect issues, branches, pull requests, and commits. The GitHub Project and issue list are being set up in FIN-000; use `tasks/todo.md` as the local checklist until the board is ready.

## Branches

Create a short-lived branch from `main` and include the issue key:

```text
feat/FIN-001-nx-workspace
fix/FIN-004-import-progress
docs/FIN-013-api-guide
```

## Pull requests

- Open a PR for every change targeting `main`.
- Start the PR title with the matching ticket key: `[FIN-001] Initialize Nx workspace`.
- Link the PR to its GitHub issue and summarize the change and verification.
- Wait for required CI checks and CODEOWNER approval before merge.
- Do not push directly to `main`.

## Commits

Start each commit subject with its ticket key:

```text
FIN-001 Initialize Nx workspace
```

## Production

Production releases are planned through the protected GitHub Environment `prod`. Deploy only reviewed changes from `main`; do not put production credentials in repository files or ordinary CI variables.

## Local development

Use Node.js 20.19+ on 20.x, 22.12+ on 22.x, or 24.x with npm. Run `npm ci`, copy `.env.example` to `.env`, and run `npm run start:api` and `npm run start:web` in separate terminals. See the README for build commands and service URLs.
