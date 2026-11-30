# MoneyMap

MoneyMap is a personal finance analyzer that turns a bank statement into a clear monthly picture. The first release is planned around one supported statement format, transaction review, spending insights, recurring-charge candidates, and an emergency-fund savings plan.

## Project status

The first app shell now includes an import-first empty state and a clearly labeled synthetic statement to explore. Sample selection is a UI preview; statement processing is the next milestone. See the [implementation plan](tasks/plan.md) and [task checklist](tasks/todo.md) for scope and progress. Do not upload real financial documents to this project until a deployment with appropriate protections is available.

## Git workflow

- Use a ticket key in branch names, for example `feat/FIN-001-nx-workspace`.
- Include the ticket key in PR titles, for example `[FIN-001] Initialize Nx workspace`.
- Start commit messages with the ticket key, for example `FIN-001 Initialize workspace`.
- Submit changes through pull requests. The CI workflow validates the PR title, lints the workspace, and builds the web app and API. As the sole maintainer, review your own PR and merge it after required checks pass; GitHub cannot require you to approve your own PR.
- Configure GitHub to allow **Rebase and merge** only and require linear history. Keep feature branches short-lived and rebase them onto the latest `main` before merging.
- Merges to `main` are the staging release point. Production releases are manually started from `main` and gated by a protected GitHub Environment named `prod`; leave **Prevent self-review** off so the sole maintainer can approve the deployment.
- GitHub repository rules and Environment protection must be enabled in repository settings; workflow files alone do not enforce them. See [Contributing](CONTRIBUTING.md#github-settings) for the setup checklist.

The GitHub Project and issue tracker are being set up as part of FIN-000. Until then, `tasks/todo.md` is the local checklist.

## Planned stack

- Nx monorepo with Angular + Ionic for a responsive, installable web app.
- NestJS API with PostgreSQL for imports, transactions, categories, and goals.
- REST for statement uploads, import lifecycle, deletion, and exports; GraphQL for dashboard summaries and transaction filters.
- GraphQL subscriptions over WebSockets for import progress updates.

## Local development

Requirements: Node.js 20.19+ on 20.x, 22.12+ on 22.x, or 24.x, npm, and PostgreSQL for local persistence work. The API and web app are managed by Nx.

```powershell
npm ci
Copy-Item .env.example .env
```

Run these commands in separate terminals:

```powershell
npm run start:api
npm run start:web
```

The web app is served at `http://localhost:4200`; the API health endpoint is `http://localhost:3000/api/health`. The web app proxies REST and GraphQL WebSocket requests to the local API. `PORT`, `DATABASE_URL`, and optional `DATABASE_SSL` settings are read from `.env`. Apply the migrations before importing a statement; see [the database setup instructions](apps/api/src/database/README.md). Use synthetic PDFs in this demo. Uploaded files are stored in the database until the import is deleted.

Build both apps with `npm run build:web` and `npm run build:api`. Run `npm run lint` for the configured ESLint targets. The CI workflow runs these same lint and build commands for pull requests to `main` and pushes to `main`.
