# Build log

## 31 October 2026 — lean Phase 00 revision

User authorized documentation/architecture revision only and explicitly prohibited implementation, dependency installation, databases/cloud resources, live integration configuration, IAM changes, deployment, commit and push. The owner-selected lean direction supersedes conflicting earlier proposals; Phase 01 approval remains pending.

### Work

Archived 52 original planning/contract/license/ignore files byte-for-byte with SHA-256 manifest; retained original requirement prose and saved revised brief with labeled diagram repair. Revised roots, architecture, schema/API, integration/import strategy, security, tests, runbooks, costs, all phase plans/backlog, research/approval/review records. Marked ADRs 0001–0006 superseded, added ADR0007 and explicit before/after/deferred scope. Removed only obsolete empty directory placeholders; added jobs placeholder.

Current runtime design is one internal web app, small single-node Managed PostgreSQL and finite 15m job. Budget $27 fixed/$35 pre-tax-FX planning envelope, ~€50 target subject to account proof. All unknown-cost sources disabled; DO first, manual imports and existing QA. No public status/queue/monitoring host/HA/archive/paid API/AI dependency. Independent offline architecture review under the threat-model skill informed the revised boundaries; no vulnerability scan or runtime control claim.

### Checks and results

- `/tmp/kbean-phase00-doccheck/bin/python /tmp/kbean_lean_validate.py`: PASS after correction of binary-floating-point rounding in the disposable arithmetic check. OpenAPI 28 paths/33 operations/43 schemas; staff operational auth and separate QA signature; no public/queue remnants; closed manual inputs and 900s samples; all 52 historical hashes intact; baseline/links/fences/scope/schema count/arithmetic checks.
- `git -C Health-system-Kb diff --check`: PASS. Separate active added-file whitespace and limited credential-pattern screens: PASS. Existing LICENSE/.gitignore unchanged.
- Reused already-installed temporary Python/PyYAML/OpenAPI validator; **no installation command run**. External research was public documentation only; no account/target access.
- Initial check failure and corrected Decimal rounding are recorded in [validation](../docs/testing/phase-00-validation.md). No unresolved mechanical failure; runtime tests NOT EXECUTED because no implementation is authorized.

### Remaining gates

Verify inventory/IdP, actual DO/job billing/limit/FX/tax and small workload; approve source permissions/no-charge allowances, retention/sampling/recovery; explicitly authorize Phase 01 local work. Optional uncertain integrations remain disabled/manual. Every temporary test/restore/resource/deploy/push requires its own explicit scope. No approval inferred.

### Earlier work

The original Phase 00 log and results are preserved in [v1 build log](../docs/archive/phase-00-v1/harness/build-log.md); its old scope and any previous validation-tool installation are historical, not actions in this revision.

### Changed-file manifest for this revision

Active files revised relative to the pre-revision snapshot:

- `AGENTS.md`
- `CHANGELOG.md`
- `GOALS.md`
- `PLANS.md`
- `PROMPTS.md`
- `README.md`
- `docs/api/README.md`
- `docs/api/openapi.yaml`
- `docs/architecture/data-flow.md`
- `docs/architecture/deployment.md`
- `docs/architecture/monitoring-model.md`
- `docs/architecture/overview.md`
- `docs/architecture/phase-00-report.md`
- `docs/architecture/repository-structure.md`
- `docs/architecture/research.md`
- `docs/assets/inventory.md`
- `docs/database/schema.md`
- `docs/decisions/0001-modular-monolith.md`
- `docs/decisions/0002-telemetry-quality.md`
- `docs/decisions/0003-publication-boundary.md`
- `docs/decisions/0004-provider-read-scope.md`
- `docs/decisions/0005-hosting-recovery-budget.md`
- `docs/decisions/0006-availability-source.md`
- `docs/deployment/cost-estimate.md`
- `docs/integrations/adapter-contract.md`
- `docs/integrations/azure.md`
- `docs/integrations/digitalocean.md`
- `docs/integrations/feasibility-matrix.md`
- `docs/integrations/firebase.md`
- `docs/integrations/future-providers.md`
- `docs/integrations/gcp.md`
- `docs/integrations/qa.md`
- `docs/operations/runbooks.md`
- `docs/requirements/master-architecture.md`
- `docs/requirements/traceability.md`
- `docs/security/access-control.md`
- `docs/security/threat-model.md`
- `docs/testing/phase-00-validation.md`
- `docs/testing/test-strategy.md`
- `harness/build-log.md`
- `harness/build/backlog.md`
- `harness/build/phase-00.md`
- `harness/build/phase-01.md`
- `harness/build/phase-02.md`
- `harness/build/phase-03.md`
- `harness/build/phase-04.md`
- `harness/build/phase-05.md`
- `harness/code-review/phase-00.md`
- `harness/context/decisions-and-open-questions.md`
- `harness/context/discovery.md`

New active planning files:

- `docs/architecture/change-summary.md`
- `docs/decisions/0007-lean-internal-mvp.md`
- `docs/integrations/manual-imports.md`
- `docs/requirements/lean-architecture.md`

History added: `docs/archive/phase-00-v1/` contains the 52 originals listed in its `snapshot-manifest.json`, plus that manifest and `HISTORICAL.md`.

Placeholder added: `jobs/.gitkeep`. Obsolete empty placeholders removed:

- `apps/worker/.gitkeep`
- `packages/database/.gitkeep`
- `packages/integrations/.gitkeep`
- `packages/monitoring/.gitkeep`
- `packages/contracts/.gitkeep`
- `packages/shared/.gitkeep`
- `packages/ui/.gitkeep`
- `infrastructure/monitoring/.gitkeep`
- `infrastructure/scripts/.gitkeep`
- `infrastructure/networking/.gitkeep`

## 5 November 2026 pre-push review

Reviewed the Phase 00 files and existing Git history for credentials, environment files and internal infrastructure identifiers. Removed two environment-specific Firebase project identifiers from the active and historical documentation and refreshed the archive checksums. The two Gitleaks matches in the archive manifest were verified SHA-256 file checksums. GitHub reported the configured origin as public, so the private-repository push is pending.

## 5 November 2026 — Phase 01 quality setup

Phase 00 was subsequently pushed to the existing public repository with the owner's explicit instruction at `74fa0f1`. This entry records local work against that revision. The owner requested the engineering-quality addendum for Phases 01–05. At intake the repository had no executable application, migrations, tests or CI workflow.

- Implemented the local part of L01-5: pinned pnpm tooling, TypeScript, Biome, Vitest, Playwright desktop/mobile, a disposable PostgreSQL launcher, security-contract regression tests and a bounded PR-only workflow. Updated active instructions, roadmap, phase plans, backlog, setup and acceptance rules. See the [milestone report](../docs/reports/phase-01-report.md).
- Ran frozen install, typecheck, lint, unit/contract (35 passed), PostgreSQL integration (1 passed) and browser isolation (2 passed). An initial lint run suggested template literals; applied the suggestions and reran cleanly. Repeated the DB integration with conflicting parent connection settings. The fixture used its own database and stopped successfully.
- Ran dependency audit, redacted Git history and working-change secret checks, Bash syntax, actionlint and local documentation checks. Local Playwright installation pruned an older cached WebKit build; restored that build and documented the cache-preserving install command.
- Outstanding: hosted CI run and approved allowance, migrations/restore, product validation, login/session/RBAC/API tests and seven-section dashboard/inventory E2E. Issue an evidence update after each significant milestone. Changes are local; the Phase 01 acceptance gate is open.

## Phase 01 foundation · database milestone · 5 November 2026

Created phase-01/foundation at 74fa0f1 with the quality addendum working tree intact. Added transactional identity and inventory migrations, restricted web grants, membership revocation triggers and an offline staff approval script. Ran pnpm test:integration on PostgreSQL 18.3: three tests passed, including runtime permissions, case-insensitive names and cross-environment/disabled-target constraints. A populated v1 upgraded twice and restored into a second database with identity and migration history intact. Browser/auth checks pending.

### Database policy reconciliation and identity milestone

The previous isolation run used Homebrew PostgreSQL 18.3 through initdb/pg_ctl and a private Unix socket. The temporary managed-only direction stopped the next local run. The owner then explicitly selected native PostgreSQL for development and automated tests, with Postgres.app preferred on macOS. Implemented that final policy and removed the managed-host connection path. No DigitalOcean resource was contacted.

On the native database, the real login callback issued opaque sessions for approved synthetic staff. Desktop tests passed for unapproved accounts, signature/nonce/email verification, logout replay, idle and absolute expiry and membership revocation. The first inventory browser run exposed stale list data after a successful create. Corrected the refresh dependency and added independent readback of the saved revision. Full regression follows.

### Inventory, dashboard and Phase 01 gate · 5 November 2026

Migrated the final setup to native PostgreSQL 18 and tested its two distinct lifecycles. The developer launcher used a persistent kbean_development DB and was stopped after a signed-in overview check. Native tests ran in a fresh kbean_test cluster with SCRAM, owner-only socket, restricted identities, automatic migrations, populated upgrade/replay and a dump restored into kbean_test_restore. No local Docker, cloud connection, production account or live provider was used. Prepared a PostgreSQL 18 GitHub Actions service and validated workflow syntax; hosted execution is pending.

Ran pnpm typecheck, lint, frozen install, optimized build, test:unit (40), test:e2e (18), test:db (2 DB tests plus 28 authenticated browser tests), job:check, dependency audit, secret scans, OpenAPI validation and actionlint. Final tests: 88 passed, zero failed/skipped. Real app tests verified both viewports, login/denials/revocation/expiry, inventory create/edit/readback, concurrency, scope, roles and error handling. Separate component fixtures verified slow/error/empty transitions. The stale list discovered during the first real create/edit run was fixed and the complete suites rerun. See the [consolidated acceptance report](../docs/reports/phase-01-report.md) and [native setup](../docs/database/local-development.md). Stop for owner review. Changes remain uncommitted.

The final desktop and mobile database suite deliberately held a lock until the actual web query timed out, verified the loading/error UI, released the lock and recovered through the retry button. All 28 DB-backed browser cases passed. The CI service branch also passed its migration and integration path locally over isolated loopback TCP. No hosted run was triggered.

## Phase 02 baseline and checkpoints A/B · 6 November 2026

Owner authorized controlled local Phase02. Inspected clean phase-01/foundation at733af8d; fetched reviewed main f9423c0, identical source tree, merged PR#1. GitHub workflow41954771693 completed successfully. Re-executed 88 baseline checks (40 unit,18 database-free browser,2 PG,28 authenticated browser), typecheck/lint/build. Created phase-02/availability-monitoring from origin/main and removed its inherited upstream to prevent accidental main push. No Phase02 publication approval exists.

Implemented monitoring/probe.mjs, model.mjs, runner.mjs and store.mjs; migration003, restricted collector role/bootstrap, offline approval/maintenance command and explicit job fixture launcher. Actual loopback HTTP/TLS checks, exact fixture capability, production URL/public DNS/address validation, pinned lookup, certificate verification, no redirects, 64KiB limit, timeouts, redacted failure categories. Live entrypoint still returns disabled/zero attempts. Unit checkpoint:72 passed, including actual HTTP/TLS; type/lint follow-up underway. Native migration upgrade/replay/dump/restore passed. Seven PG tests passed including 20 real fixture targets, four-request concurrency,40 attempts, overlap/duplicate no-call, lock loss/crash unknowns, transitions/history/grants/rollback/retention. No cloud resources or persistent development records changed.

Defects found and corrected: pg JavaScript array serialization required explicit JSON for fixture history; pg date parsing in the machine timezone shifted historical UTC dates; raw retention boundaries must preserve full daily summaries across repeated runs. Additional review is strengthening aggregation to one worst-required-endpoint result per service slot, preserving historical required flags, and processing old raw backlog after long collector outages. These follow-ups require another final run before checkpoint closure.

Checkpoint C is in progress: endpoints/status API and Overview/Application Status/configuration UI are connected. Initial36 authenticated browser cases passed at1440x900 and360x800, including all28 Phase01 regressions and8 new monitoring cases. The inventory timeout regression moved from the former Application Status placeholder to Settings; a new real PostgreSQL timeout/retry test covers the monitoring page. Initial visual review found detail-panel padding and off-screen history presentation issues; corrections precede final screenshots. API/OpenAPI and technical documentation reconciliation are still in progress. No passing contract-only check is counted as live app evidence.

## Phase 02 checkpoints C/D and local acceptance gate · 6 November 2026

Final implementation connects the existing five endpoint/status contracts to real stored observations. Updated apps/web monitoring server/component, route/dashboard/inventory/CSS, OpenAPI, shared monitoring modules, migration003/native identity tools, fixture runner and tests. Updated permanent Git instructions, roadmap, model/schema/security/setup/test docs; added ADR0008, operations guide, A–K acceptance report, PR draft and selected desktop/mobile screenshots.

Final unique results:75 unit/security-contract/executor,8 real PostgreSQL,18 database-free browser and36 authenticated browser tests passed (137 total, zero failures/skips). The focused stored-evidence visual rerun passed two existing cases without increasing the unique total. Typecheck, lint (no warnings), optimized build, frozen install, dependency audit, OpenAPI validation, shell syntax and diff whitespace passed. The real20-target/40-attempt test completed in8.997s with concurrency<=4. Explicit fixture command completed four finite runs of four attempts each and cleaned up. Default command remained disabled with zero attempts.

Final review corrected worst-required-endpoint service arithmetic, historical required periods, run/slot FK integrity, long-gap retention and stalled-DNS classification. A new in-flight lock-loss test confirms cancellation without committed checks. The expanded retention test verifies61-day gaps, repeated rollup and12-month expiry. A browser test initially selected the full20-monitor fixture service and received the correct409 limit response; it now creates its own service. Cross-environment target IDs and URL-change approval revocation pass on the actual API. Screenshots were visually reviewed; fixtures are synthetic, not live health.

Gitleaks history clean. All tracked/new nonignored source files reviewed: only the two unchanged, already-reviewed archived SHA-256 checksum matches at manifest lines23/52, no new secret exposure. No environment credentials or traces are staged. Existing Phase01 hosted workflow41954771693 passed; Phase02 hosted CI awaits authorized push/PR. No cloud/live endpoint/IAM/paid API/deployment action occurred. Development data was preserved; all task-owned fixture resources stopped. The feature branch remains uncommitted/unpushed at reviewed main f9423c0. Owner review and publication permission are the next gate; no Phase03 work.


## Phase 02 publication authorization

The owner approved the proposed commit, feature-branch push and review PR. Rechecked the branch, diff and secret boundary before publication. Implementation and test evidence are unchanged from the local acceptance report; only authorization records were updated. Merge, live monitoring, cloud changes, deployment and Phase 03 remain outside this approval.

## Phase 03 checkpoint A · 9 November 2026
Fetched main and verified PR #2 merge be8d2eb contains b084305. Created a clean feature branch. Updated AGENTS, PLANS and the execution plan. Added infrastructure/metrics.ts, imports.ts and digitalocean.mjs with controlled metric descriptors, offline authority, bounded matrix parsing and counter reset handling. Reviewed the official DigitalOcean Monitoring REST, pricing and scopes pages. Account-level cost and resources remain unverified. Ran vitest run tests/unit/infrastructure.test.ts: 7 passed. Next verify database grants, replay, corrections and end-to-end ingestion. No live credential or request.

## Phase 03 checkpoint B
Migration 004 adds scoped resource capabilities, import identities, separate checked ingestion views, immutable observations, explicit corrections, bounded daily accumulation and request reservations. Existing migrations are unchanged. The finite fixture entrypoint exercises the adapter with a controlled matrix and collector identity. Initial native integration run passed eight existing checks. After adding the descriptor, grant, correction rollback and exact-once retention test, all nine passed. Native launcher upgraded through v3, reran v4 and restored a dump into a separate database. Next validate the operator UI and API against those tables.

## Phase 03 checkpoint C
Connected the private metrics/imports/integrations routes and Infrastructure Health to PostgreSQL. Added provider selection, source and freshness labels, raw/daily UTC charts and manual and CSV forms. Typecheck and optimized build passed after adding explicit pagination response types. Initial authenticated browser run exposed a selector mismatch for the manual form on both viewports. Switched to the accessible combobox role and exact name. Added changed-preview/replay and CSRF tests. Recheck both viewports after rebuilding.

## Phase 03 checkpoint D · local review gate

The final build on the Phase 03 branch passed 161 unique automated checks. Repeats during debugging are excluded.

| Command | Observed result |
| --- | --- |
| `corepack pnpm test:unit` (Vitest) | 85 passed, including provider fixtures, import validation, contracts and previous regressions |
| `PATH="$PWD/node_modules/.bin:$PATH" bash database/native.sh verify` | 10 PostgreSQL tests and 48 authenticated Playwright tests passed. Disposable migration, v3 sentinel preservation, replay, separate native dump/restore of identity and manual metric, and collector maintenance succeeded. |
| `playwright test --output=/tmp/kbean03-final-public` | 18 public, isolated browser and component-fixture checks passed |
| `bash database/native.sh monitoring` with project binaries on PATH | Finite fixture entrypoint completed, including controlled adapter to collector-role persistence |
| `tsc --noEmit`, `biome lint .`, `next build apps/web --webpack`, `bash -n database/native.sh` | Passed. Optimized production-mode app served locally in the authenticated browser suite. |
| `corepack pnpm audit --audit-level=high` and frozen offline lockfile check | No known vulnerabilities, pinned lockfile accepted |
| `git diff --check`, changed-file review, redacted Gitleaks history and full nonignored snapshot | History clean. Two snapshot matches were existing archive manifest checksums at lines 23 and 52. Verified archive and migrations 001–003 against main. No new exposure found. |

Added archived-only UI discovery and validated a 40-day-old retained metric using staging data and an empty production view. Tested that two collector connections contending for the same resource budget spend one reservation. The read API validates response projections and exposes safe metadata. Admin disable uses a restricted database function. The maintenance command performs one bounded batch. Revised docs include the metric dictionary, effective permissions, source/age semantics, migration and rollback, and account approval requirements.

Browser issues resolved during verification included label lookup, datetime-local normalization, a newer sample obscuring an older fixture on the latest view, and a locator matching both SVG title and textual detail. One overlapping intermediate browser run lost a Playwright trace during context cleanup. The final complete authenticated run passed after separating output directories from independent browser runs.

Changes are grouped under infrastructure/, database/migrations/004_infrastructure.sql, database/register-resource.mjs, database/migrate.mjs, database/native.sh, jobs/check.mjs, apps/web/lib/{infrastructure,metric-output}.ts, the existing API dispatcher and dashboard, the new infrastructure component, styles, Playwright config, tests/{unit,integration,e2e,support}, docs/{api,architecture,database,decisions,integrations,operations,security,testing,reports}, AGENTS, PLANS, README and harness. The [acceptance report](../docs/reports/phase-03-report.md) and [PR draft](code-review/phase-03-pr.md) are ready for review. Actual provider validation, hosting cost, publication and hosted CI remain open.

## Phase 03 hosted CI repair · PR #3

In [Engineering quality run 42606570972](https://github.com/davidfrank96/Health-system-Kb/actions/runs/42606570972), the desktop inventory timeout/recovery check failed before Settings rendered its loading indicator. PostgreSQL logged the blocked services SELECT and concurrent session last_seen UPDATE timeouts. The catch-all API handler held the session row lock through the slow read. A second request using the same cookie could exhaust its own timeout authenticating.

Changed the API handler to commit GET session validation and renewal before starting the data transaction. Reads still validate expiry, staff membership and environment access. Mutations continue to authorize and write in the same transaction. The dashboard regression now deliberately starts a same-session inventory request under an exclusive services lock, verifies PostgreSQL sees a waiter, and requires the identity API to return 200 while the read is blocked. It also checks the inventory 503, visible error and successful retry after release.

Ran the strengthened desktop check against the original commit in an isolated checkout. It failed with “inventory finished first.” With the fix, both desktop and mobile passed twice using native disposable PostgreSQL and the optimized Next.js build (`bash database/native.sh browser --grep 'inventory shows a slow database read' --repeat-each=2`). Typecheck, lint and build passed. The full hosted result is recorded by GitHub Actions on the pushed commit.

## Phase 04 checkpoint A · QA intake
Verified PR #3 and its CI fix are in main at 4156c0b. Updated the existing phase plan, AGENTS and PLANS. Added migration 005, local sender validation, ingestion, manual provenance and scoped reads (apps/web/lib/qa.ts, operations.ts, security.ts, audit.ts and API dispatcher). Raw bytes are bounded before decoding. Keys have independent service/environment scope, an expiry and at most two overlapping keys. Reviewed hostnames restrict HTTPS evidence. Manual statements and webhook runs use different identities. Initial focused Vitest run: 2 passed, 0 failed/skipped. Native PG integration: 10 earlier checks passed, v4 populated upgrade/rerun and restore passed. End-to-end delivery/rotation tests and UI remain to be verified. The real sender agreement, costs, keys and schedule remain unverified.

## Phase 04 checkpoint B · incidents and maintenance
Added incident creation, timeline updates with independent actor/time, scope-checked evidence, immutable terminal state, revision checks, and future maintenance scheduling/edit/cancel. Updated the Phase 02 executor, current-status read and sampling function to consistently omit cancelled windows. The SQL trigger serializes overlapping service schedules and rejects changes after start. Historical recalculation through the staff API is prohibited. All 12 native PG tests passed, including two new tests for QA rollback, concurrent deduplication and maintenance slot reconciliation. Three focused unit tests passed (lifecycle, UTC windows, escaping, QA). No skips. Files include migration 005, operations.ts, reports.ts, monitoring/store.mjs, web/lib/monitoring.ts and tests/{unit,integration}/operations.test.ts. Next: real browser workflows, accurate historical aggregates, export audit and concurrency checks. Real sender access remains pending.

## Phase 04 checkpoint C · reports and staff workflows

Wired QA, incidents, maintenance, reports and overview to authenticated handlers; added report aggregation, CSV export, filtering and responsive forms. Source: apps/web/components/operations, dashboard.tsx, lib/reports.ts, operations.ts and tests/e2e/operations.spec.ts. The first browser run passed 6/10; PostgreSQL rejected a bare UTC day alias in both report and export. Fixed both SQL aliases and added a numerical regression: two successful vs three failed service slots gives 40%; one raw sample plus three retained samples gives mean 25. Native integration then passed 13/13; authenticated Playwright passed 58/58 and public/component Playwright 18/18. None skipped. Updated the operational guide, API and database documentation. Current collection status is not historical failure telemetry. Next: final security, restore and review checks.

## Phase 04 checkpoint D · verification and owner review

The accepted baseline was origin/main at 4156c0b, not the older local main pointer. Native PostgreSQL 18 upgraded the populated v4 baseline, replayed v5, ran retention and restored identity, metric and incident history. Typecheck, lint, optimized build, 91 unit/security/contract tests, 13 PostgreSQL tests, 18 public/component and 58 authenticated Playwright tests passed; 180 distinct checks, no failures/skips in the passing runs. Report regression coverage also checks that a backdated staff resolution cannot erase the incident state known before the resolution was recorded; resolved-incident retention preserves recently recorded notes. The independent evidence-link/concurrency case also passed on both viewports. The full harness was rerun cleanly after a mid-run launcher edit caused an invocation to exit with a shell parse error after tests. The finite job ran successfully with controlled fixtures; the dependency audit returned no known vulnerabilities. OpenAPI specification validation passed. Review included Gitleaks history/working-tree scans and migration integrity; two known archived checksum matches were unchanged. No unrelated test-generated Phase 03 screenshot updates were retained.

Files: shared QA, report and mutation modules; operations components; new migration, test harness and tests; OpenAPI, architecture/security docs, operator guide, ADR 0010, six synthetic screenshots, local PR draft and [Phase 04 report](../docs/reports/phase-04-report.md). Commands are documented in the operator guide and test strategy. Next decision: owner review. Unverified real sender, partial historical collection evidence and disabled providers remain explicit limitations. No publication or deployment.

## Server-readiness audit · checkpoint A · 17 December 2026

The owner authorized a cross-phase source/architecture/security/maintainability and responsive UI audit with surgical local fixes before a future server rollout. Verified Phase 04 merged at `6f50bb6` and its hosted CI passed; started `audit/server-readiness` from that clean merged revision. No existing changes were discarded. New commit/push, provisioning, deployment and live integration remain unauthorized.

The security review identified one medium request-handling finding. Added resource limits and preserved authorization checks. Two unit regressions reproduced the issue and passed after the fix. Browser tests verified timeout handling and continued session availability on both viewports.

The dependency audit flagged a critical development-only Vite advisory. A plain transitive update did not replace the peer resolution; pinned Vite 8.3.7 with a documented security override, discarding the unsuccessful lockfile attempt. No production framework major or new runtime dependency was added. The audit now reports no known vulnerabilities. The first bare pnpm invocation selected the machine's Node 24/pnpm 11 and refused the existing store; all authoritative checks use project Node 22.23.2/Corepack pnpm 10.34.9.

Prepared explicit managed PostgreSQL mode with approval, fixed identities, CA/hostname validation, no insecure TLS override and no local fixture identity. Destructive bootstrap/test guards continue to require local targets. Added `start:hosted` for the separately approved App Platform command. Real local TLS handshakes verified trusted CA acceptance, hostname mismatch and untrusted certificate rejection; no remote database was contacted. Initial unit fixtures missing their now-required local host and one test ProcessEnv type were corrected. The complete first pass then passed 96 unit/security/contract checks, 13 native PostgreSQL checks (including upgrade/replay/restore), 60 authenticated built-app browser checks, 18 public/component checks, lint, types and optimized build. No skips in those runs.

## Server-readiness audit · checkpoint B · responsive UI and maintainability

Hands-on Chromium inspection used a new disposable `pnpm review` session. A valid 120-character unbroken service name made a 286px monitoring row render 1341px of content, clipped by its parent; document-width-only tests missed this. Added wrapping/minimum-width rules and a regression that checks the card itself at 320/360/768/1440px. Also corrected a mobile history padding rule that was overridden later in the stylesheet and added textarea/summary focus styling.

Consolidated private browser fetch/session-expiry recovery into one small helper, removed unused Phase 01 inventory display branches, and reduced the incident transition condition to the equivalent terminal-state rule. Added real expired-session browser cases for QA, infrastructure and CSV export. Maintenance responses now include the scoped service name so the application-status view does not display a UUID; its existing browser workflow checks this. QA has an explicit refresh control and timelines display recorded as well as stated timestamps. No schema migration was rewritten and no broad component rewrite was attempted.

Updated AGENTS, setup, database, deployment, API and security/testing docs. Full verification of the final UI changes is running; results and remaining operational gates will be recorded in the consolidated audit report. Working-tree secret scan found only the two unchanged archived SHA-256 manifest matches (lines 23 and 52); Git history scan passed. Generated sessions and traces stay ignored.

## Server-readiness audit · checkpoint C · local review complete

Final consolidated evidence: 96 unit/security/contract checks, 13 real PostgreSQL integration checks, 68 authenticated built-app Playwright checks and 18 public/component checks passed (195 distinct checks, no final failures/skips in executed scope). After the last navigation/spacing edits, all 24 affected dashboard/infrastructure cases and all 18 public/component cases passed again. A final keyboard inspection found that the skip-link target did not receive focus; added tabindex -1 to main and verified keyboard activation with the focused actual-app navigation test on both viewports (2/2). Its first test attempt incorrectly assumed initial focus after Next navigation; the corrected test waits for rendered app data and exercises Enter from the focused skip link. Final types, lint and build passed; lint has only the prior 94 informational suggestions. Frozen install, dependency audit, shell syntax and whitespace checks passed. Migrations 001–005 and archived documents are unchanged.

Hands-on Chromium checked all seven sections at 320/360/768/1440px: 28 combinations with no page overflow and with the current navigation item visible. Four reviewed synthetic screenshots and machine-readable measurements are retained in docs/reports/evidence/server-readiness-*. The bounded 30-second local five-session read smoke completed 290 requests, zero errors, p50 18ms, p95 23ms and maximum 50ms. This is small-fixture evidence, not the 15-minute representative-data/1 GiB release workload. The controlled finite job completed successfully. Git history secret scan passed; the final nonignored source scan again reported only the two unchanged archived checksum false positives. No credentials, environment secrets or traces were added to Git.

The [audit report](../docs/reports/server-readiness-audit.md) includes fixes, test failures/resolutions, maintainability recommendations and unverified hosted gates. New configuration supports explicitly approved managed TLS connections and a hosted start command; no remote connection was attempted. All task-owned review/test browsers, synthetic issuers, app processes and disposable clusters stopped; persistent development data was preserved. Changes remain local, unstaged and uncommitted on audit/server-readiness at baseline 6f50bb650ae1db3a033a09cabb03ef842a5a20b3. No commit, push, merge, live integration, resource provisioning or deployment. Stop for owner review.

## Asset Management · 28 December 2026 · baseline and storage

Verified 37 modified and 14 untracked files at 6f50bb6. Preserved SHA-256 copies of all 51 in local Git metadata. Gitleaks scanned the 45 source, configuration, migration harness, test and documentation files without findings. The checked-in environment template has empty secret fields. Six generated audit measurements/screenshots remain local and untracked. The initial diff of feature/asset-management against its local audit/server-readiness baseline was empty. No publication.

Added migration 006 with three inventory tables and an ordinary view for component status. No service records or collector grants. Updated database/migrate.mjs, database/native.sh, tests/support/upgrade.mjs and the foundation and asset integration tests. `PATH="$PWD/node_modules/.bin:$PATH" bash database/native.sh integration` passed 15/15 with native PostgreSQL 18, populated v5 to v6, replay, restore, role/constraint checks, release revision changes and both 720-hour boundaries. API, UI and full regressions pending.

### Scoped API and validation

Added private asset and release dispatch to the existing session-checked route. Reused the operations cursor, If-Match, CSRF, audit and transaction controls. Asset writes bind the replay action to environment and digest to path, revision and payload. The SQL list reduces assigned components to one asset before filtering by status, counting and paging. The initial focused `node_modules/.bin/vitest run tests/unit/assets.test.ts` passed 3/3 and `corepack pnpm typecheck` passed. Live HTTP and UI behaviour still require the browser run.

### Dashboard and live editing

Registered the eighth section with the existing environment navigation. Added the compact cards, semantic seven-column table, private detail dialog and manual forms. Updated the two navigation suites and authenticated Playwright selection. PostgreSQL and API tests cover stale writes, including a separate observation revision when removing a component. Typecheck and the optimized build passed. Initial lint findings on semantic regions and selector specificity were corrected. The scroll area retains a documented keyboard tab stop. A refactor to avoid double parsing briefly failed type narrowing and was corrected before the build.

The first focused desktop run passed the role workflow but timed out locating a filter by exact label. The browser accessibility tree exposed the expected combobox, so the test now addresses it by role and name. `PATH="$PWD/node_modules/.bin:$PATH" bash database/native.sh browser assets.spec.ts --output=output/playwright/assets-focused` passed 8/8. A concurrent lint run read temporary trace HTML. After the run finished, source lint passed. Screenshots prompted a follow-up on tablet wrapping, mobile row identification and visibility of the active section across viewport changes.

### Responsive and access review

The first tablet screenshot split a one-word environment label. Applied a no-wrap rule, kept row names in view during table scrolling, and recentered the existing active navigation link when changing viewport width. Release target options now load only when assigning a component. The component test initially matched a Next.js route announcer as well as the expected alert, and the second viewport check inherited vertical scroll from the previous keyboard interaction. Scoped the assertion to main and returned to the page top between independent viewport checks.

After rebuilding, `bash database/native.sh browser assets.spec.ts --output=test-results/asset-ui` passed 10/10 including one staff member with separate roles across environments and replay after revocation. `corepack pnpm test:e2e --output=test-results/asset-public` passed 20/20 including loading, retry, empty and denied fixture states. Reviewed Chromium captures at 320/360/768/1440. Monitoring workload and complete integrated verification remain pending.

### Local measurement

Used five independently authenticated Chromium contexts with disposable native PostgreSQL fixtures. The isolated benchmark ran 50 asset and 50 monitoring overview reads per size after warmups. At 0, 100, 1,000 and 10,000 single-component assets, asset p95 was 8.3, 9.4, 11.2 and 46.0 ms. Overview p95 was 11.0, 10.5, 9.3 and 6.7 ms respectively. All 400 timed requests succeeded and totals were checked. This short run cannot establish sustained or hosted performance. No provider traffic or new job.

### Full regression and recovery

Ran `corepack pnpm test:unit` after adding all eight OpenAPI operations. All 107 tests passed, including three manual inventory validation tests and the inherited-session contract for each operation. Verified 62 local references in the asset contract. The first combined `PATH="$PWD/node_modules/.bin:$PATH" bash database/native.sh verify` passed 15 native integration and 80 authenticated browser checks. The local wrapper preserved existing screenshots and test output around the run. `corepack pnpm audit --audit-level=high` and the Gitleaks history scan reported no findings.

A separate fresh disposable database received the complete migration sequence twice without the staged upgrade fixtures. The version list was 1–6 with zero asset or observation records. Added a real asset-table timeout test, which passed on desktop and mobile while monitoring stayed available. `bash database/native.sh monitoring` completed all four controlled local fixture runs. The combined suite was started again to include both new timeout checks. The implementation uses no new dependencies, paid services or provider access.

### Final Asset Management review

The final `PATH="$PWD/node_modules/.bin:$PATH" bash database/native.sh verify` run passed 15/15 database and 82/82 signed-in browser checks, including both timeout recoveries. Verified the prior 12 screenshots and restored pre-existing test output. The disposable cluster stopped. Together with 107/107 unit, security and contract checks and 20/20 public and component checks, the final result was 224 passes with zero failures or skips. This count excludes focused repeats, migration rehearsals, four finite job runs and 400 measured requests.

`corepack pnpm typecheck`, `corepack pnpm lint`, `corepack pnpm test:unit`, `bash -n database/native.sh` and `git diff --check` passed. Lint had 111 informational suggestions and no warnings or errors. The 17 new suggestions concern template string style. The final application build used `NEXT_TELEMETRY_DISABLED=1 corepack pnpm build`. Documentation includes the [review report](../docs/reports/asset-management.md), manual guide, ADR 0011, schema, API contracts, access controls and test strategy. Local Chromium screenshots cover 320, 360, 768 and 1440 CSS pixels and the horizontally scrolled mobile status column.

Review the manual inventory change against the separate audit commit `c7c4b6f`. Six generated audit artifacts remain untracked and preserved. Owner review, publication of either change, hosted CI, real-device and assistive-technology checks, sustained workloads, hosted recovery and pricing remain open. No live services were enabled.

## Dashboard UI polish · PR #7 baseline · 28 December 2026

Started `feature/dashboard-ui-polish` from the verified merged revision `3899f08` with clean tracked files. Confirmed the six existing untracked audit files against their saved hashes. Captured the existing Overview, Application Status, Reports and Asset Management screens at 1440 and 360 CSS pixels using the built app, a disposable native PostgreSQL 18 database and synthetic local identities.

Separated collection state and stale evidence from service conditions. The model allows stale evidence alongside a fresh required check showing Down or Degraded. Reports use the existing coverage reason and show both denominators. The existing navigation links expand on small screens, and the same asset rows reflow with visible version labels. No changes to data collection, permissions, routing, database or dependencies.

Updated the monitoring, report, workspace navigation, dashboard and asset components and shared stylesheet, six test files and the three operator guides. Initial review led to a more compact report and fixes for CSS specificity and test-only NodeList iteration. Fourteen focused signed-in browser checks passed. Additional keyboard testing exposed lost focus after closing an asset and a missed immediate reopen when waiting for the native close event. Closing the dialog before React removes it restored focus. Eight rapid Close/Escape and reopen cycles passed at 360 and 1440px.

Final local verification used Node 22.23.2, pnpm 10.34.9, Next.js 16.4.5, Vitest 5.1.0, Playwright 1.64.1 with Chromium and PostgreSQL 18.3. `NEXT_TELEMETRY_DISABLED=1 corepack pnpm build`, `corepack pnpm typecheck`, `corepack pnpm lint` and `git diff --check` passed. Lint reported 110 informational suggestions. The final suites passed 227 checks with no failures or skips. Focused repeats are excluded.

- `corepack pnpm test:unit` passed 108 checks, including the stale overlap and the existing 95% rule.
- `corepack pnpm test:e2e --output=test-results/ui-polish-pr7-post-focus` passed 22 public and component checks. Report edge cases use controlled responses for no eligible slots, unknown results, low coverage and the exact boundary.
- `bash database/native.sh verify` passed 15 database integration and 82 signed-in browser checks, including migrations, replay, independent restore, authorization, navigation, inventory actions and report export. A local wrapper preserved 17 earlier screenshots and prior test results. The disposable cluster stopped.

The running app's weekly report matched both API percentages and denominators and all three UTC timestamps. Forty layout samples across four pages from 320 to 1440px had no page or navigation overflow. The desktop asset captures matched the baseline byte for byte. Keyboard navigation, the browser accessibility tree and 363 selected text contrast samples (minimum 5.33:1) were checked. Review the local comparisons under `output/dashboard-ui-polish-review/`. The written A–C requirements and the merged app served as the reference. Physical devices, screen readers, other browser engines and hosted CI remain unverified. Local owner review is pending.
