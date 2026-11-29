# MoneyMap Task List

Tasks are ordered by dependency. This local checklist bootstraps the tracker; complete FIN-000 first, then create one GitHub issue per FIN task and use GitHub Projects as the authoritative day-to-day board. Use the FIN ticket key in branches (`feat/FIN-001-nx-workspace`), PR titles (`[FIN-001] Initialize Nx workspace`), and commits (`FIN-001 Initialize workspace`). `main` accepts changes through PRs with passing CI; the sole maintainer reviews and merges them. Use Rebase and merge only. Production deploys are manually approved through the protected GitHub Environment `prod`, with Prevent self-review disabled.

## Phase 1: Foundation

### Task 0: Set up the GitHub repository workflow and project tracker (FIN-000)

**Description:** Connect this workspace to the already-created public `MoneyMap` repository and establish GitHub Projects/Issues as the work tracker before implementation proceeds.

**Acceptance criteria:**
- [x] The public repository uses `main` as its default branch and the local workspace has the repository configured as `origin`.
- [ ] The README, contributing guide, implementation plan, and checklist are available in the repository through the PR workflow.
- [ ] A GitHub Project has Backlog, Ready, In Progress, Review, and Done statuses and is linked to the repository.
- [ ] Issues are created for FIN-000 through FIN-016, with acceptance criteria, verification, and dependency information; the project board reflects their initial status.
- [ ] Repository docs identify GitHub Issues/Projects as authoritative and explain the FIN key branch, PR, and commit conventions.

**Verification:** Confirm the repository remote and default branch, open the project board, and check that each issue appears in the project with the correct key and dependency notes.

**Dependencies:** None

**Files likely touched:** Git remote/config, README, contributing guide, task tracking documentation; GitHub repository/project/issues settings.

**Estimated scope:** Medium

### Task 1: Initialize the Nx Angular/Ionic and NestJS workspace (FIN-001)

**Description:** Create the monorepo baseline with an Angular/Ionic responsive app, NestJS API, shared TypeScript contracts, local development commands, and environment examples.

**Acceptance criteria:**
- [x] Nx serves the web app and API from documented commands.
- [x] Shared contracts are imported by both app and API without circular dependencies.
- [x] Local configuration documents PostgreSQL connection settings without committing secrets.

**Verification:** Nx lint and production builds pass for the web app and API. The API health endpoint returns its shared response type, and the web landing route serves the MoneyMap page locally.

**Dependencies:** Task 0

**Files likely touched:** Nx config, app/API project config, package manifest, environment example, README.

**Estimated scope:** Medium

### Task 2: Define the single-user finance data model and migrations (FIN-002)

**Description:** Add persisted statement imports, transactions, categories, review state, and one emergency-fund goal, with migrations and development seed support.

**Acceptance criteria:**
- [x] Schema records import lifecycle, source filename, safe fingerprint, transaction date/description/amount/currency/category, and review state.
- [x] Monetary values use integer minor units and database relationships support deleting an import and its transactions.
- [ ] Apply the migration and synthetic seed against local PostgreSQL; verify seeded records and cascading import deletion.

**Verification:** Apply migrations to a clean local database, run repository data-layer checks, and inspect seeded synthetic records.

**Dependencies:** Task 1

**Files likely touched:** API data module/schema, migration files, seed script, env example.

**Estimated scope:** Medium

### Task 3: Add the app shell and synthetic sample entry point (FIN-003)

**Description:** Build the navigation and empty states that orient a first-time visitor and allow starting with a clearly labeled sample statement.

**Acceptance criteria:**
- [x] Responsive dashboard shell shows the import-first empty state without fabricated personal totals.
- [x] A sample PDF is visibly labeled synthetic and can be selected from the app.
- [x] Keyboard focus and accessible names cover the primary navigation and sample action.

**Verification:** Run app checks/build and manually inspect narrow and wide layouts plus the empty and sample selection states.

**Dependencies:** Task 1

**Files likely touched:** App routes, shell, sample selection component, sample asset, styles.

**Estimated scope:** Medium

## Checkpoint: Foundation
- [ ] Public repository is connected to the local workspace and GitHub Project/issues are the active tracker.
- [ ] Workspace apps start locally and the schema migrates against a local PostgreSQL instance.
- [x] The landing screen clearly identifies synthetic sample statements.
- [ ] Review with the project owner before proceeding to import implementation.

## Phase 2: First working finance path

### Task 4: Import the supported sample PDF and expose lifecycle status (FIN-004)

**Description:** Implement the REST import entry point and import lifecycle, connect the sample action to it, and stream progress/completion via GraphQL subscription over WebSockets.

**Acceptance criteria:**
- [ ] User can start an import with the supplied sample and see queued/processing/completed or failed status.
- [ ] Import state is persisted, and the UI can reload the current state after reconnecting.
- [ ] API documentation describes upload, status, subscription event shape, and failure states.

**Verification:** Run focused API and UI checks/build; manually follow sample import and simulate a subscription reconnect.

**Dependencies:** Tasks 2, 3

**Files likely touched:** Import API module, GraphQL subscription, shared contracts, UI import flow/data access, API docs.

**Estimated scope:** Medium

### Task 5: Parse, validate, categorize, and review statement transactions (FIN-005)

**Description:** Implement the first text-based PDF parser, persist extracted transactions, assign useful initial categories, and let the user correct/review extracted rows.

**Acceptance criteria:**
- [ ] Supported sample parses into expected transaction dates, descriptions, and signed amounts with total validation.
- [ ] Unsupported, scanned, or malformed documents fail clearly without partial transactions.
- [ ] User can change a transaction category and mark it reviewed; updates persist.

**Verification:** Run parser and API/UI checks; verify expected sample rows and exercise malformed and unsupported sample cases.

**Dependencies:** Task 4

**Files likely touched:** Parser and fixtures, transaction API/categorization, review UI, shared types.

**Estimated scope:** Medium

### Task 6: Build dashboard totals and transaction filtering (FIN-006)

**Description:** Serve income/spending summaries and flexible transaction filters through GraphQL, then connect the transaction list and dashboard totals.

**Acceptance criteria:**
- [ ] Monthly income, spending, and net totals reconcile to included transaction amounts.
- [ ] User can filter by date range, category, text, and income/expense; empty results are explained.
- [ ] Filter state and displayed totals update together.

**Verification:** Run GraphQL/API and app checks/build; compare a manually calculated sample total with the dashboard and exercise combined filters.

**Dependencies:** Task 5

**Files likely touched:** GraphQL schema/resolvers, transaction query service, shared filters, dashboard/list UI.

**Estimated scope:** Medium

## Checkpoint: Import and review
- [ ] A sample statement can be selected, parsed, reviewed, and reflected in dashboard totals.
- [ ] Import progress reaches a terminal state on both success and failure.
- [ ] Review the first end-to-end path before adding derived insights.

## Phase 3: Insights and data lifecycle

### Task 7: Add spending trends and category breakdowns (FIN-007)

**Description:** Add monthly spending trend and category breakdown views driven by the same transaction scope and filters as the dashboard.

**Acceptance criteria:**
- [ ] Trend and category totals are calculated from persisted transactions and match transaction filters.
- [ ] Charts have text summaries or tables and remain legible at mobile widths.
- [ ] No chart implies data for months with no imported transactions.

**Verification:** Run focused checks/build and compare plotted values with the underlying transaction list at desktop and mobile widths.

**Dependencies:** Task 6

**Files likely touched:** GraphQL summary fields, aggregation service, chart components, accessible summaries/styles.

**Estimated scope:** Medium

### Task 8: Detect likely recurring charges (FIN-008)

**Description:** Identify likely recurring expenses from repeated merchant/description and amount patterns, and present them as candidates for user review.

**Acceptance criteria:**
- [ ] Candidate rules identify repeated transactions with a supported cadence and a documented tolerance.
- [ ] UI shows merchant, observed cadence, and estimated amount, with a way to dismiss a false positive.
- [ ] Candidate totals are labeled estimates and do not alter transaction categories or savings calculations.

**Verification:** Run detection checks with recurring, irregular, and near-match fixtures; manually confirm dismiss behavior.

**Dependencies:** Task 6

**Files likely touched:** Recurrence service, API query, shared types, recurring charges view, fixtures.

**Estimated scope:** Medium

### Task 9: Calculate and save an emergency-fund savings plan (FIN-009)

**Description:** Let the user set a target in months of essential expenses and calculate a monthly contribution plan from the target, current savings, and selected timeline.

**Acceptance criteria:**
- [ ] User can set target months, current saved amount, and a desired completion date.
- [ ] Plan shows target amount, remaining amount, and required monthly contribution with currency rounding explained.
- [ ] Inputs and resulting plan persist and can be edited.

**Verification:** Run calculation/API/UI checks against hand-calculated examples including zero remaining and invalid inputs.

**Dependencies:** Task 6

**Files likely touched:** Goal schema/API, calculation service, shared goal types, goal form/summary UI.

**Estimated scope:** Medium

### Task 10: Export transactions and delete an import with its extracted data (FIN-010)

**Description:** Add filtered transaction export and a deliberate delete action that removes a statement import, its transactions, and derived summaries.

**Acceptance criteria:**
- [ ] CSV export matches the current selected date/category/text filters and uses documented columns.
- [ ] Delete requires explicit in-app confirmation and removes the file and all extracted records for that import.
- [ ] Dashboard, trends, recurring candidates, and import list refresh to reflect deletion.

**Verification:** Run API/UI checks; export a filtered sample and verify deletion removes all related records and updates every view.

**Dependencies:** Tasks 5, 6

**Files likely touched:** Export/delete endpoints, storage service, persistence relation, UI actions, API docs.

**Estimated scope:** Medium

## Checkpoint: Core user flow
- [ ] Filtered transactions, trends, recurring candidates, and savings plan use imported data.
- [ ] Deleting an import removes its transactions and updates summaries.
- [ ] Review data lifecycle and calculation behavior before portfolio polish.

## Phase 4: Recruiter-ready finish

### Task 11: Add upload security, limits, and clear parser failure handling (FIN-011)

**Description:** Enforce file and request limits, content checks, safe temporary storage, privacy-conscious logs, and cleanup paths for failed imports.

**Acceptance criteria:**
- [ ] API rejects oversized and non-PDF files and verifies actual file content before parsing.
- [ ] Temporary files are cleaned on parse failure and successful deletion; document contents are never logged.
- [ ] User-facing errors distinguish invalid type, unsupported statement layout, and processing failure without exposing internals.

**Verification:** Run upload validation and lifecycle checks for oversized, mismatched MIME, malformed, and successful files.

**Dependencies:** Task 4

**Files likely touched:** Upload validation/interceptor, storage lifecycle, error mapping, configuration, API docs.

**Estimated scope:** Medium

### Task 12: Add ticket-key pull-request validation and repository workflow guidance (FIN-012)

**Description:** Add a GitHub Actions check that validates ticket keys in PR titles and document the FIN key, branch, commit, board, and branch-protection conventions.

**Acceptance criteria:**
- [ ] Pull requests without a valid `[FIN-NNN]` title key fail the named workflow check; valid keys pass.
- [ ] Workflow docs specify branch and commit formats and Backlog/Ready/In Progress/Review/Done board columns.
- [ ] Setup instructions explain making this check required in a ruleset and protecting `main`.

**Verification:** Validate workflow syntax and exercise matching and nonmatching title examples; verify documented settings in repository configuration when available.

**Dependencies:** Task 1

**Files likely touched:** GitHub Actions workflow, contributing guide, README.

**Estimated scope:** Small

### Task 13: Document architecture, API, setup, and decisions (FIN-013)

**Description:** Publish the system diagram, local setup, supported parser contract, REST/GraphQL API guide, WebSocket rationale, and concise architecture decisions.

**Acceptance criteria:**
- [ ] Fresh-clone setup and sample-demo instructions are complete and reproducible.
- [ ] System diagram and API documentation match implemented routes, fields, and events.
- [ ] Architecture decisions explain REST/GraphQL boundaries, subscription transport, data retention, and first-release exclusions.

**Verification:** Follow the instructions from a clean checkout and cross-check documented API examples against the running API schema.

**Dependencies:** Tasks 4, 5, 6, 10, 12

**Files likely touched:** README, docs/architecture, docs/api, docs/decisions, diagram asset/source.

**Estimated scope:** Medium

### Task 14: Polish accessibility, responsive layout, PWA, and demo path (FIN-014)

**Description:** Complete keyboard/screen-reader support, responsive behavior, installable PWA metadata, and an obvious synthetic end-to-end demo route.

**Acceptance criteria:**
- [ ] Primary flow is usable by keyboard and communicates import progress/errors to assistive technology.
- [ ] Dashboard, filters, charts, and goal screens work at mobile and desktop sizes.
- [ ] PWA install metadata and offline fallback behave as documented; demo content remains clearly synthetic.

**Verification:** Run app checks/build and manually audit keyboard flow, narrow viewport layouts, and install/offline behavior in a supported browser.

**Dependencies:** Tasks 3, 4, 6, 7, 8, 9

**Files likely touched:** App components/styles, manifest/service worker config, accessible text, screenshots/demo assets.

**Estimated scope:** Medium

### Task 15: Prepare deployment configuration and Android build artifact path (FIN-015)

**Description:** Add reproducible deployment configuration for the selected demo providers and a CI build path that produces a downloadable Android artifact where supported.

**Acceptance criteria:**
- [ ] Frontend/API/database configuration and environment variables are documented for the selected providers.
- [ ] Deploy process and cold-start/paused-database behavior are documented using current provider limits.
- [ ] CI can produce and retain a versioned Android build artifact without publishing to an app store.

**Verification:** Run production builds and the documented deployment validation; download and smoke-check the generated Android artifact on an emulator/device.

**Dependencies:** Tasks 1, 11, 13, 14

**Files likely touched:** Deployment config, CI workflow, environment docs, Capacitor/Android build config.

**Estimated scope:** Medium

### Task 16: Configure repository rules and production deployment gates (FIN-016)

**Description:** Configure the single-maintainer repository so code reaches `main` through pull requests with passing CI and linear history, and production deploys run only through a protected GitHub Environment named `prod`.

**Acceptance criteria:**
- [ ] `main` disallows direct pushes and requires pull requests, successful CI, up-to-date branches, and linear history; GitHub allows Rebase and merge only.
- [ ] CI runs on PRs to `main` and pushes to `main`, validating PR ticket titles, linting, and building both apps; add test checks when Nx test targets are introduced.
- [ ] Staging deployment runs after successful CI on `main`; production deploy jobs target the protected `prod` environment, run manually from `main`, and use environment-scoped secrets and a separate production database.
- [ ] GitHub Environment requires maintainer approval for `prod`, with Prevent self-review disabled so the sole maintainer can approve the deployment.
- [ ] Repository rules and environment protection are applied and verified in GitHub; PR human-approval rules are not required for the sole maintainer.

**Verification:** Confirm direct pushes to `main` are rejected; verify a PR is blocked until CI passes and its branch is current; confirm only Rebase and merge is available; confirm production deployment waits for `prod` approval and only accepts runs from `main`.

**Dependencies:** Tasks 0, 12, 15

**Files likely touched:** GitHub Actions CI/deploy workflows, deployment configuration, repository rules/environment settings, workflow documentation.

**Estimated scope:** Medium

## Checkpoint: Complete
- [ ] All task acceptance criteria are met and documented.
- [ ] A fresh clone can follow setup instructions and complete the synthetic sample demo.
- [ ] The maintainer has applied and verified required checks, rebase-only merging, linear history, and `main` protection.
- [ ] Direct pushes to `main` are blocked, and production deployment is gated by the protected `prod` environment.
- [ ] Public demo handles synthetic data by default and clearly explains upload retention before accepting real statements.
