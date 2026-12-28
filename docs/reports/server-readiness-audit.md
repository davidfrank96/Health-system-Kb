# Cross-phase server-readiness audit

17 December 2026 · Phase 00–04 · branch `audit/server-readiness` · baseline merged `main` at `6f50bb6`.

## Decision

The lean architecture remains appropriate for the internal system. Keep one Next.js application, one PostgreSQL database and the finite scheduled job. The audit identified and corrected specific security, configuration, maintainability and responsive UI defects without replacing the architecture or rewriting published migrations.

The local foundation is suitable for owner review before an explicitly approved **isolated hosted pilot**. This is not a production-readiness certification or deployment authorization. Real DigitalOcean connectivity/grants, Google identity policy, small-plan capacity, managed recovery and account costs remain unverified. No cloud resource, live integration, commit, push or merge was performed by this audit.

## Scope and method

Reviewed first-party application routes/auth/session handling, domain modules, SQL migrations and grants, monitoring executor/runner, provider/import/QA boundaries, dashboard components, test harness, CI and configuration. Reviewed the code paths against the approved lean requirements and exercised actual local PostgreSQL and the optimized Next.js application. Generated code, installed dependency source and archived superseded architecture are excluded from line-by-line first-party review. Dependency advisories and secret exposure were checked separately.

One reviewer examined the source and ran automated and local application checks. The baseline review recorded one medium security finding. The team verified the fix with regression tests. The original scan remains local. This review did not include an independent penetration test or hosted validation.

## Findings and changes

| Priority | Finding | Surgical change and evidence |
| --- | --- | --- |
| Medium security | Request handling needed stronger resource limits. | Bounded request processing and database transactions, preserved authorization checks and verified timeout handling and session availability in unit and browser tests. |
| Critical development dependency advisory | The test toolchain included an affected version of Vite. | Pinned Vite 8.3.7 and updated its transitive dependencies. The dependency audit found no known vulnerabilities. Remove the override when normal resolution includes the fix. |
| Hosted pilot blocker | Database configuration accepted only local targets and the ordinary start command bound to loopback. | Added explicit managed mode with approval, DigitalOcean hostname, CA/hostname validation and purpose-specific identities; prepared `start:hosted`. Bootstrap/reset/tests and fixture identity reject managed mode. Real local TLS handshakes verify trust/hostname failure cases. Actual DigitalOcean connection is still pending. |
| Responsive defect | A valid unbroken 120-character service name produced 1341px of content inside a 286px monitoring row. The parent clipped it, so page-width-only checks passed incorrectly. | Wrap row content and allow grid children to shrink. Regression checks both row content and page bounds at 320/360/768/1440px. Corrected overridden mobile history padding. |
| Mobile navigation/visual quality | The horizontally scrolling navigation could hide the active section after navigation. Infrastructure forms/content lacked consistent panel insets. | A small client navigation wrapper centers the active link without moving document focus; existing seven-section test now checks active-link visibility. Reused the existing panel/form styling and readable source/cost labels. Added textarea/summary focus styling. |
| Session-expiry UX | QA, infrastructure and report export could present generic failures after expiry, unlike older sections. | One small private-fetch helper consistently redirects expired sessions to sign-in. Real database-expiry tests cover all three paths on desktop/mobile. Existing 403 handling and server RBAC are preserved. |
| Keyboard accessibility | The skip link scrolled the document without moving keyboard focus to the main content. | Made the main landmark programmatically focusable; the existing actual-app navigation test now verifies focused skip link → Enter → focused main on both viewports. |
| Misleading maintenance display | The compact maintenance view received no service list and showed UUIDs. | The scoped maintenance projection includes `serviceName`; the browser workflow verifies that Application Status shows the actual service name. OpenAPI updated. |
| Maintainability | Unreachable Phase 01 inventory display branches and a verbose incident transition expression obscured the implemented behavior. | Removed unused inventory section/overview branches. Replaced the equivalent transition expression with the terminal-state rule: resolved incidents cannot be updated. Kept existing SQL/domain boundaries and regression coverage. |
| Evidence usability | QA had no explicit refresh; timeline display omitted the recorded timestamp. | Added refresh that updates the query interval and resets pagination. Show both stated and recorded timeline times. No automated polling or new data framework. |

## Verification

Toolchain: Node 22.23.2, Corepack pnpm 10.34.9, PostgreSQL 18, Next.js 16.4.5, Vitest 5.1.0, Playwright 1.64.1, Gitleaks 8.30.1. All database operations used disposable native clusters and restricted test identities, with local fixture HTTP/OIDC/provider servers. No Docker or remote database dependency was introduced.

| Check | Executed result |
| --- | --- |
| `corepack pnpm test:unit` | **96 passed**, no failed/skipped. Includes source contracts, domain functions, actual HTTP executor/TLS tests and three managed-connection tests. These are not all live application tests. |
| `PATH="$PWD/node_modules/.bin:$PATH" bash database/native.sh verify` | **13 PostgreSQL integration checks and 68 authenticated built-app Playwright checks passed**, no failed/skipped. Populated v1→v3→v4→v5 migration, replay, independent dump/restore of identity/metric/incident history and retention succeeded. |
| `playwright test --output=/tmp/kbean-audit-final-public` | **18 public application/component/browser-isolation checks passed**, no failed/skipped. Component fixture results are separate from authenticated application results. |
| Distinct automated checks | **195**; repeated runs and focused reruns are not counted again. |
| `bash database/native.sh monitoring` | Completed finite controlled fixture collections and persistence; live integrations remain disabled. |
| `corepack pnpm typecheck`; `corepack pnpm lint`; `NEXT_TELEMETRY_DISABLED=1 corepack pnpm build` | Passed. Lint retains 94 existing informational style suggestions (primarily template literals), with no errors/warnings after cleanup. They do not justify a broad formatting rewrite. |
| `corepack pnpm install --frozen-lockfile --offline`; `corepack pnpm audit --audit-level=high` | Frozen lock accepted; no known vulnerabilities in the fresh audit. |
| `bash -n database/native.sh`; `git diff --check` | Passed. Published migrations 001–005 and archived source are unchanged from the baseline. |
| Gitleaks history and nonignored working-tree snapshot | History clean. Working-tree scan reports only two unchanged archived SHA-256 manifest strings at lines 23/52, reviewed as false positives. No new credential exposure found; `.env.example` contains placeholders only. |

After the last navigation/spacing changes, the affected dashboard/infrastructure suite passed **24/24** and the public/component suite passed **18/18** again. The final keyboard-focus correction also passed the focused navigation check on both viewports (**2/2**), after rebuilding. Final typecheck, lint and optimized build passed. No final failing/skipped check remains in the executed scope. Hosted CI has not run for these uncommitted changes.

Hands-on Chromium reviewed all seven sections at **320, 360, 768 and 1440px**: all 28 combinations had no page overflow and kept the active navigation item visible. The additional automated long-label regression checks the card content, not only document width. Layout measurements remain local.

A **30-second, five-session** local smoke test alternated inventory and overview reads: **290 requests, zero errors, p50 18ms, p95 23ms, maximum 50ms**. This used small seeded data without a 1 GiB memory cap. It does not satisfy the documented 15-minute representative-data release workload or establish hosted performance. Measurements remain local.

Four synthetic screenshots covering desktop overview and reports, mobile infrastructure and mobile navigation remain local. The audit preserved the prior Phase 03 and 04 screenshots.

### Failures investigated

The new request-handling tests reproduced the issue and passed after remediation. Tightening local-test guards initially exposed two fixture-authority tests without an explicit local host; the fixture setup was corrected. A new test environment type needed `NODE_ENV`. A bare pnpm invocation used the machine's Node 24/pnpm 11 and refused the existing store; authoritative runs use the pinned toolchain. The first dependency update left Vite's peer version unchanged, so the unsuccessful lockfile attempt was discarded and a targeted override used. Navigation hook lint required making the selected section part of the DOM lookup. The keyboard regression initially assumed the first Tab after navigation always starts at the skip link; Next navigation focus restoration made that assertion fail. The test now waits for hydrated app data and exercises keyboard activation from the skip link, then asserts focus on main. The first ad hoc workload attempt used a clock API unavailable in the CLI sandbox; it was discarded, then rerun successfully with the supported clock. All were investigated rather than counted as successful checks.

## Architecture and simplification assessment

- **Keep the modular monolith and SQL.** Authenticated server routes, scoped parameterized SQL, explicit migration/grant boundaries and finite jobs fit the small internal workload. Microservices, Redis, a persistent worker, a generic repository framework or an ORM rewrite would add operational cost and migration risk without demonstrated need.
- **Keep the evidence safeguards.** Idempotency, optimistic revisions, append-only attribution, correction lineage, signed cursors, SSRF/DNS checks and isolated database roles are purposeful controls. Their length alone is not evidence of overengineering.
- **Consolidate only shared policy.** The private-fetch helper removes inconsistent expiry handling. The remaining domain forms have different validation/preview/approval rules; merging them into a generic form framework would make those differences harder to inspect.
- **Defer broad file splits.** Monitoring/infrastructure components and the operations API are sizable. Split at a demonstrated change boundary when extending them, keeping behavior covered. A cosmetic extraction of every small fragment is not required for this pilot.
- **Known optimization opportunity:** monthly reporting currently builds a full prior-period report to compare availability. A future focused change can share the availability calculation and avoid unrelated prior metrics/QA reads. No representative-data bottleneck was established here, so aggregation semantics were preserved.
- **Retention needs an explicit operational decision.** Telemetry/QA retention exists; session, audit/import metadata and budget-row retention/archival needs a documented schedule and ownership before long-term production use. Avoid deleting provenance merely to shrink tables.
- **Tailwind/tooling scope:** the UI mostly uses semantic CSS. Replacing the stylesheet/reset or test tooling now would risk visible changes without a measured benefit. No new production styling, data fetching or monitoring dependency was added.

## Hosted pilot and later production gates

These are required follow-ups, not work performed or implicitly approved by this audit:

1. Approve an isolated DigitalOcean pilot, actual account/region plans and itemized costs within the €50/month target. This audit does not verify a monthly bill or hard cap.
2. Create and review separate database identities/permissions, trusted sources/private routing and CA-verified TLS. Run migrations once through a separate migration process; confirm exact major version and runtime grants. Do not use the local bootstrap or test/reset harness against the managed database.
3. Configure HTTPS/callback/origin, real Google client, approved staff memberships and MFA policy. Exercise real login/logout/expiry/RBAC over the hosted proxy. A signed local OIDC fixture does not establish tenant policy.
4. Verify startup/health checks, redacted operational diagnostics, reconnect behavior, rollback, backup recoverability and an approved managed restore rehearsal. Local SQL restore is not DigitalOcean PITR evidence.
5. Run representative retained-data/performance and small-plan memory checks. The release workload in the test strategy, assistive-technology review and cross-browser checks remain pending. Current browser coverage is Chromium desktop/mobile emulation, not real iOS/Android hardware or a WCAG certification.
6. Separately approve real QA sender mapping/signing, provider read scopes, bounded cost usage, exact public probe targets and job schedule/termination. They remain disabled; no assumption that a stored provider reading proves live collection.

The [prepared managed configuration guide](../database/managed-postgresql.md) lists runtime variables and the approval-bound rollout sequence. The [audit build plan](../../harness/build/server-readiness-audit.md) and [build log](../../harness/build-log.md) retain implementation history. Stop for owner review before publication or server work.

## Final repository state

Audit changes remain unstaged and uncommitted on `audit/server-readiness`; HEAD is unchanged at `6f50bb650ae1db3a033a09cabb03ef842a5a20b3`. No new remote branch or CI run was created. Task-owned browsers, issuers, app processes and disposable PostgreSQL clusters were stopped. Persistent development data was not reset. The local review gate is complete; publication and hosted work await the owner’s next instruction.
