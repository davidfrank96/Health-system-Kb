# Asset Management · local review

28 December 2026 · `feature/asset-management` · review base `audit/server-readiness` at `c7c4b6f`

## A. Implementation summary

The eighth private section supports manual hardware, hosted resources, software and deployed builds. The seven original sections remain in order. A stable inventory ID and environment identify an asset. OS, firmware, package and build observations can change without creating another asset. The dashboard has four cards and the approved seven columns. Search and filters change rows and totals together.

An administrator maintains identities, component assignments and shared release evidence. Operators maintain observations and document confirmed actions. Viewers can inspect details. No security assessment, release discovery, patching or provider calls are included.

## B. Architecture and code changes

- [Migration 006](../../database/migrations/006_assets.sql) adds three tables, environment-qualified references, uniqueness and column-limited web grants. An ordinary SQL view shares the freshness and confirmation rules across reads. Earlier migrations are unchanged.
- [Asset API](../../apps/web/lib/assets.ts) uses the existing private handler, pool, transactions, signed pagination, revision checks and audited writes. One list statement reduces components to one asset, applies the status filter and calculates counts before paging. Component and target ID break equal-priority ties.
- [Dashboard](../../apps/web/components/assets.tsx) uses the shared read, save, field, error and pagination controls. Selecting an asset opens a native dialog. Release options are requested only when the administrator opens assignment. Mobile table scrolling keeps asset names visible. The navigation rail rechecks the active link on resize.
- There are no new environment variables, packages, application processes, provider permissions or scheduled jobs. The existing PostgreSQL 18 launcher includes the migration.

## C. Verification

**224 checks passed, with no failures or skips in the final suites.** Focused reruns and performance requests are excluded from this total.

The local stack used Node 22.23.2, Corepack pnpm 10.34.9, PostgreSQL 18.3, the optimized Next.js application and Playwright Chromium with synthetic accounts. The OIDC exchange, session cookies, HTTP requests, restricted web database identity and storage were real. The issuer, cloud inputs and inventory examples were fixtures.

| Check | Evidence |
| --- | --- |
| Unit, security and API contracts | `corepack pnpm test:unit` passed 107 checks. Eight private operations inherited session security. |
| Database | `bash database/native.sh verify` passed 15 integration checks. Populated 005 → 006, replay and independent native dump/restore preserved the older evidence and the asset pair. A separate empty database installed and replayed all six migrations without seeding inventory. |
| Public and component browser checks | `corepack pnpm test:e2e --output=test-results/asset-public` passed 20 checks. Includes unauthenticated denial, browser isolation and a separate component fixture for loading, retry, empty and denied states. |
| Authenticated browser checks | The final combined run passed all 82 checks, including real asset read timeouts and recovery at both viewport sizes. See the [build log](../../harness/build-log.md). |
| Static and supply-chain gates | TypeScript, lint, optimized build, shell syntax, diff whitespace and dependency audit passed. Biome reported 111 informational style suggestions, including 17 in the new files, with no warnings or errors. The history scan found no leaked credentials. |
| Monitoring | Four controlled finite fixture runs completed. Creating assets left service totals unchanged. The monitoring overview still answered while the asset table was locked. |

The browser checks verify inventory persistence after reload and change of role, duplicate identities, repeated and competing writes, mixed-environment staff, hidden IDs, shared evidence updates, stale revisions, source timestamps, selection of the displayed version pair, 51-row paging, long names and versions, and the original seven sections. Exact 720-hour boundaries on both sources are tested in PostgreSQL. At 320, 360, 768 and 1440 CSS pixels the document stayed within the viewport. The table remained scrollable by keyboard. Desktop, tablet, narrow mobile and the scrolled mobile status view are captured under `output/playwright/assets-*.png` for local review.

Initial failures involved filter and alert selectors, a test retaining vertical scroll between viewport changes, a TypeScript narrowing error and lint diagnostics. Fixes and reruns are in the build log. Visual inspection also caught a split environment name and the need to keep asset names visible during horizontal scrolling.

### Read workload

Five separate signed-in browser contexts alternated reads of the built asset list and existing monitoring overview. Each size used 50 timed requests per route after warmups. Each synthetic asset had one assigned component. The first page contained at most 50 items. All 400 timed requests succeeded, with expected counts.

| Assets | Inventory p50 | Inventory p95 | Overview p95 |
| ---: | ---: | ---: | ---: |
| 0 | 6.3 ms | 8.3 ms | 11.0 ms |
| 100 | 7.3 ms | 9.4 ms | 10.5 ms |
| 1,000 | 9.7 ms | 11.2 ms | 9.3 ms |
| 10,000 | 40.6 ms | 46.0 ms | 6.7 ms |

Calculating exact totals requires reading matching component states. Page size limits the response, while work grows with the matching inventory. These short loopback samples were below the one-second p95 target. The lower overview timings at larger sizes do not establish an improvement. The test did not simulate the sustained release workload, memory cap, real hosting latency, or billing.

## D. Documentation

See [manual operation](../assets/inventory.md#manual-asset-management), [the architecture decision](../decisions/0011-manual-assets.md), [schema](../database/schema.md), [API](../api/README.md), [OpenAPI](../api/openapi.yaml), [permissions](../security/access-control.md) and [test strategy](../testing/test-strategy.md). Run `corepack pnpm review` after building for a disposable review session. Create a synthetic inventory record as admin. Stop the launcher with Ctrl-C to remove its temporary database.

## E. Security and quality review

Every write is scoped and authorized before idempotent replay. Hidden resource IDs behave like missing IDs. Environment changes reset UI state. The collector has no access to the three new tables. Manual evidence consists of plain text references and UTC source dates. A missing version or stale source cannot produce Current. An unexplained difference stays unknown. Review takes precedence over update, then unknown, then current. A replacement observation or a new release revision invalidates the earlier confirmation.

The system keeps current evidence and audit receipts. It cannot reconstruct a full prior-version timeline. Status is evaluated on reads, so reload an already-open page to see newly expired evidence. Only authorized manual decisions determine applicability and whether a different release is newer. Concurrent edits may reorder offset-based pages. Start again at the first page after edits.

## F. Acceptance and publication gate

Manual inventory, migration and restoration, role separation, status and count reconciliation, browser workflows, responsive layout and monitoring isolation have local evidence. Owner review remains open. The written compact layout was the reference. No original asset screenshot was available for pixel comparison. Real-device, additional browser engine and assistive-technology testing, hosted CI, managed database recovery, cost validation and sustained release performance remain separate gates.

The source baseline contains 45 reviewed files from the original audit. Six generated audit screenshots and measurements were preserved outside commits. The original 51-file manifest was verified before implementation. Compare the feature with the reviewed audit base `c7c4b6f` to isolate the inventory changes. Review the audit separately against `main`. No merge, provisioning, deployment or provider activation occurred.
