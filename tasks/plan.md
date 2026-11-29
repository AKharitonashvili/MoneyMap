# Implementation Plan: MoneyMap

## Overview

Build a responsive Angular + Ionic personal finance app in an Nx monorepo, backed by a NestJS API and PostgreSQL. The first release supports one user and one statement format, offers clearly labeled synthetic sample statements, imports transactions with live progress, lets the user review and filter categorized activity, identifies likely recurring charges, calculates an emergency-fund savings plan, and deletes a statement together with its extracted data. The repo should also demonstrate a professional GitHub workflow and include architecture, setup, API, and demo documentation.

## Architecture Decisions

- Use Nx to keep the Angular/Ionic application, NestJS API, and shared contracts in one workspace; keep the mobile experience responsive and PWA-installable.
- Treat the first release as a single-user demo. Do not add sign-in or multi-tenant authorization until deployment requirements call for it; document the privacy implications of the demo deployment.
- Keep statement parsing behind a format-specific service. Support one text-based PDF statement format for the first release; reject unsupported and scanned PDFs with a clear message rather than attempting OCR.
- Use PostgreSQL as the source of truth for imports, transactions, categories, review state, and the savings goal. Keep currency amounts in integer minor units and retain source references for traceability.
- Use REST for PDF upload, import lifecycle, deletion, and export. Use GraphQL for dashboard aggregates and transaction filtering. Use a NestJS GraphQL subscription over WebSockets for import progress so progress and completion share one typed event stream; document the transport choice.
- Seed only clearly marked synthetic data and provide sample PDFs generated for the app's supported format. Never present sample results as the user's own imported data.
- Create a public GitHub repository for the portfolio project and connect this local workspace to it before implementation work begins.
- Use GitHub Projects as the execution tracker: create Backlog, Ready, In Progress, Review, and Done columns; create one issue per FIN task and keep dependencies and status current. `tasks/todo.md` is the bootstrap checklist until those issues exist; after migration, GitHub Issues/Projects are authoritative and `tasks/plan.md` remains the durable architecture and sequencing reference.
- Use short-lived FIN-keyed feature branches from `main`; require pull requests, passing CI, and linear history. Configure GitHub to allow Rebase and merge only and require branches to be up to date. Keep repository write access limited to the sole maintainer, who reviews and merges their own PRs; do not require PR approvals that the author cannot provide.
- Run CI on pull requests and pushes to `main`. Deploy successful `main` changes to staging. Start production releases manually from `main` and gate them with the protected GitHub Environment `prod`; keep Prevent self-review disabled for the single-maintainer workflow. Use separate staging and production databases and environment-scoped secrets. Apply and verify repository/environment settings in GitHub; workflow YAML alone does not enforce them.
- Use Cloudflare Pages for the web app, Render for the API, and Supabase for PostgreSQL as the initial deployment plan. Verify provider deployment steps, account identifiers, and current free-tier limits during FIN-015 before enabling deploy jobs.

## Dependency Map

Nx workspace and shared contracts → database schema and migrations → import lifecycle and parser → GraphQL dashboard/filter queries → connected review and trends UI → recurring-charge and savings calculations → export/delete hardening → portfolio docs, accessibility, PWA, CI and deployment.

## Task List

### Phase 1: Foundation
- [ ] Task 0: Create the public GitHub repository and project tracker (FIN-000)
- [ ] Task 1: Initialize the Nx Angular/Ionic and NestJS workspace (FIN-001)
- [ ] Task 2: Define the single-user finance data model and migrations (FIN-002)
- [ ] Task 3: Add the app shell and synthetic sample entry point (FIN-003)

### Checkpoint: Foundation
- [ ] Public repository is connected to the local workspace and GitHub Project/issues are the active tracker.
- [ ] Workspace apps start locally and the schema migrates against a local PostgreSQL instance.
- [ ] The landing screen clearly identifies synthetic sample statements.

### Phase 2: First working finance path
- [ ] Task 4: Import the supported sample PDF and expose lifecycle status (FIN-004)
- [ ] Task 5: Parse, validate, categorize, and review statement transactions (FIN-005)
- [ ] Task 6: Build dashboard totals and transaction filtering (FIN-006)

### Checkpoint: Import and review
- [ ] A sample statement can be selected, parsed, reviewed, and reflected in dashboard totals.
- [ ] Import progress reaches a terminal state on both success and failure.

### Phase 3: Insights and data lifecycle
- [ ] Task 7: Add spending trends and category breakdowns (FIN-007)
- [ ] Task 8: Detect likely recurring charges (FIN-008)
- [ ] Task 9: Calculate and save an emergency-fund savings plan (FIN-009)
- [ ] Task 10: Export transactions and delete an import with its extracted data (FIN-010)

### Checkpoint: Core user flow
- [ ] Filtered transactions, trends, recurring candidates, and savings plan use imported data.
- [ ] Deleting an import removes its transactions and updates summaries.

### Phase 4: Recruiter-ready finish
- [ ] Task 11: Add upload security, limits, and clear parser failure handling (FIN-011)
- [ ] Task 12: Add ticket-key pull-request validation and repository workflow guidance (FIN-012)
- [ ] Task 13: Document architecture, API, setup, and decisions (FIN-013)
- [ ] Task 14: Polish accessibility, responsive layout, PWA, and demo path (FIN-014)
- [ ] Task 15: Prepare deployment configuration and Android build artifact path (FIN-015)
- [ ] Task 16: Configure repository rules and production deployment gates (FIN-016)

### Checkpoint: Complete
- [ ] All task acceptance criteria are met and documented.
- [ ] A fresh clone can follow setup instructions and complete the synthetic sample demo.
- [ ] GitHub repository settings for required checks, rebase-only merges, linear history, and protected `main` are reviewed with the maintainer.
- [ ] Direct pushes to `main` are blocked, and production deployment is gated by the protected `prod` environment.

## Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| PDF layouts vary and extraction may silently misread amounts or dates | High | Lock the initial format to one synthetic sample layout; validate totals and required fields; let the user review extracted transactions before treating them as final. Reject unrecognized layouts. |
| Sensitive statement data is uploaded to a demo backend | High | Keep sample statements synthetic, set strict size/type limits, avoid logging document contents, explain retention, and implement explicit import deletion. Decide production authentication and storage controls before public use with real data. |
| WebSocket progress and persisted import state can drift | Medium | Persist lifecycle state and publish events from state transitions; have the client reload status after reconnect. |
| Duplicate imports create duplicate spending | Medium | Compute a content fingerprint and define duplicate behavior; surface an explicit duplicate result instead of importing silently. |
| Provider free tiers pause or change | Medium | Keep deployment optional and verify provider limits immediately before deployment; document cold-start and database-pause behavior. |
| Repository settings cannot be guaranteed by workflow YAML | Medium | Provide exact setup instructions; have an authorized repository maintainer apply and verify rulesets and required checks. |

## Open Questions

- Which real-world bank statement layout should the initial PDF parser support? Until selected, use a documented synthetic layout as the parser contract.
- Which ORM/migration tool should be used for PostgreSQL? Choose during FIN-002 based on the generated Nx/Nest conventions and migration workflow.
- Should the demo persist uploads on local disk or object storage? Start with temporary local storage for development and define deletion semantics before deployment.
- What currency and locale should the first release display? Keep calculations currency-neutral and use a configurable demo default until decided.
- Does the public demo need a shared backend, or should it run as a local-only demo to avoid handling real user documents?
- Which real statement format should be supported after the synthetic format is complete?

## Task Details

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
- [ ] Nx serves the web app and API from documented commands.
- [ ] Shared contracts are imported by both app and API without circular dependencies.
- [ ] Local configuration documents PostgreSQL connection settings without committing secrets.

**Verification:** Run focused workspace checks, then the app/API build and start commands; confirm both health/landing routes respond locally.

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

