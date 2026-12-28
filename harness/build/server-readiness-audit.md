# Server readiness audit — 17 December 2026

Scope: review the merged Phase 04 revision `6f50bb6` on `audit/server-readiness`, fix demonstrated defects surgically, and verify locally. No publication, provisioning, deployment or live integration is authorized by this audit.

1. Review first-party auth/API, SQL and grants, jobs/imports, dashboard, CI and configuration. Separate security defects, maintainability improvements and future operational decisions.
2. Strengthen request handling and preserve authorization. Add unit and built-application regressions.
3. Patch the vulnerable transitive development dependency. Prepare explicit managed-database TLS settings and a hosted start command while preserving local-only destructive tooling.
4. Inspect the responsive dashboard and simplify only behavior-preserving code. Verify desktop, narrow/mobile, keyboard and error states.
5. Execute lint, types, unit/security tests, PostgreSQL 18 migration/upgrade/restore and integration tests, built-app Playwright tests, public/component browser checks, dependency and secret scans.
6. Record results, limitations, deployment prerequisites and architectural recommendations in `docs/reports/server-readiness-audit.md` and the build log. Stop before commit, push or deployment.

The source review identified one medium request-handling finding. The dependency audit identified a critical development-only advisory. Both were addressed and verified locally.

Completed locally. The consolidated report records 195 distinct passing automated checks, focused final UI/keyboard reruns, 28 responsive combinations, a bounded five-session smoke test, fixes, reviewed secret-scan matches and remaining hosted gates. No publication or deployment.
