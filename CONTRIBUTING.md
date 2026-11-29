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
- Review your own PR, confirm the required CI checks pass, then merge it. The sole maintainer cannot satisfy a separate PR approval requirement by approving their own PR.
- Do not push directly to `main`.
- Use **Rebase and merge**. Rebase the feature branch onto the latest `main` before merge; keep the history linear.

## Commits

Start each commit subject with its ticket key:

```text
FIN-001 Initialize Nx workspace
```

## Production

Each successful merge to `main` is intended to deploy to staging. Production releases are manually started from the latest successful `main` build and require approval through the protected GitHub Environment `prod`. Configure environment protection so only `main` can deploy, and leave **Prevent self-review** off so the sole maintainer can approve their own deployment. Use separate staging and production databases and environment-scoped credentials. Never put credentials in repository files or ordinary CI variables.

## GitHub settings

Workflow files do not enforce repository branch rules or Environment approvals. Configure these controls in GitHub after adding workflows:

1. In repository merge settings, enable **Rebase and merge** and disable merge commits and squash merging. Require linear history.
2. Add a ruleset for `main` that requires a pull request, requires the `CI / Pull request title` and `CI / Lint and build` checks, requires branches to be up to date before merging, and blocks force pushes and deletions. Do not enable required human approvals for this single-maintainer repository; GitHub does not let a PR author approve their own PR.
3. Keep repository write access limited to the maintainer. This is the practical merge authorization for the personal repository; do not add collaborators with write access unless the approval policy is revisited.
4. Create the `staging` and `prod` GitHub Environments and add their respective deployment secrets when provider resources are configured in FIN-015. Configure `prod` to allow deployments from `main` only and require the maintainer's approval. Leave **Prevent self-review** disabled.
5. Verify the rules and environment settings in GitHub. A green workflow alone does not prove the settings are active.

## Local development

Use Node.js 20.19+ on 20.x, 22.12+ on 22.x, or 24.x with npm. Run `npm ci`, copy `.env.example` to `.env`, and run `npm run start:api` and `npm run start:web` in separate terminals. See the README for build commands and service URLs.
