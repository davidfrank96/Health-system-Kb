# Prepared Managed PostgreSQL connection

Status: configuration code and local TLS verification only. No DigitalOcean resource or connection has been created. Use the existing native PostgreSQL 18 workflow until the owner authorizes a particular rollout. Automated tests and resets remain local/CI only.

## Runtime configuration

Supply these privately as runtime environment variables, never in source control or client-prefixed variables:

| Variable | Requirement |
| --- | --- |
| `KBEAN_DB_MODE` | `managed` (omitted means `local`) |
| `KBEAN_MANAGED_DB_APPROVED` | `yes` only after approval for this specific database |
| `KBEAN_DB_TIER` | `development`, `staging` or `production`; never `test` |
| `KBEAN_DB_NAME` | Exactly `kbean_<tier>` |
| `KBEAN_DB_HOST` | Approved hostname ending in `.db.ondigitalocean.com`, without URL/port |
| `KBEAN_DB_PORT` | The port from the approved connection details |
| `KBEAN_DB_USER`, `KBEAN_DB_PASSWORD` | Dedicated `kbean_<tier>_web` login and its private credential |
| `KBEAN_DB_CA` | Full PEM CA certificate from the approved database connection details; preserve actual newlines |
| `APP_ORIGIN` | Exact public HTTPS origin, without a path |
| `OIDC_ISSUER` | `https://accounts.google.com` |
| `OIDC_CLIENT_ID`, `OIDC_CLIENT_SECRET`, `SESSION_SECRET` | Approved OIDC client and a random 32-byte base64 session key |

The connection uses `rejectUnauthorized: true` and verifies the server hostname. No plaintext fallback, arbitrary connection URL or `sslmode=require` shortcut is accepted. `NODE_TLS_REJECT_UNAUTHORIZED=0` and `KBEAN_LOCAL_FIXTURES=1` are rejected in managed mode. Local settings still allow only private sockets or literal loopback.

The web pool has five connections, a four-second connection timeout, five-second SQL statement timeout and ten-second idle-transaction timeout. Body uploads have a five-second total deadline and finish before a write transaction opens. Size caps remain route-specific (64 KiB JSON, 128 KiB QA, 256 KiB CSV). Migrations/checks enforce PostgreSQL major 18.

Use separate databases and identities for development, staging and production. Monitored service labels inside a database are not database isolation. Keep local/CI synthetic identities and data out of all hosted databases.

## Approved rollout procedure — not executed by this audit

1. Approve the region, small-plan costs, ownership, retention and rollout scope. Confirm PostgreSQL 18 availability and private networking/trusted-source support for both web and job. Do not open the database to all addresses.
2. The database administrator creates the target database and its `kbean_<tier>_migrator`, `_web` and `_collector` roles, with distinct credentials. Migrator owns the database/schema; runtime roles have no superuser, role creation, database creation or schema creation authority. Revoke public database connect/temporary privileges; grant only required identities access. Review effective grants after migrations.
3. Give **only the separate migration process** `KBEAN_MIGRATION_USER=kbean_<tier>_migrator`, its `KBEAN_MIGRATION_PASSWORD`, managed connection settings and `KBEAN_MIGRATION_APPROVED=yes`. Run `corepack pnpm db:migrate`. Applied migration digests are immutable; the runner uses an advisory transaction lock and rollback on failure. Never run `database/bootstrap-local.mjs`, `--test-v*`, reset scripts or integration tests against the managed database.
4. Build the locked revision using Node 22.x and `corepack pnpm install --frozen-lockfile`, then `NEXT_TELEMETRY_DISABLED=1 corepack pnpm build`. Set `PORT` to the App Platform HTTP port and use `corepack pnpm start:hosted`. This listens on `0.0.0.0`; ordinary `start`, `local` and `review` stay on loopback. Keep managed credentials out of build-time and PR environments.
5. Configure HTTPS, the exact OIDC `/auth/callback` redirect, approved staff memberships/MFA policy, and readiness `/health/ready` and liveness `/health/live`. Test real sign-in/logout, cookie behavior, access denials and a small authorized read/write workflow on isolated hosted data. Health readiness alone proves neither migrations/grants nor identity configuration.
6. Separately approve backup/restore rehearsal, rollback, modest workload/performance and collector scheduling. Keep live probes, provider adapters and the real QA sender disabled until their own gates pass. Current QA webhook configuration accepts only isolated fixtures.

No unattended provisioning script or deployment workflow was added. This guide is preparation, not evidence that hosted behavior, recovery, costs or IAM have been verified.

## Evidence and sources

Local tests exercise configuration refusals and real loopback TLS handshakes with an ephemeral certificate: trusted CA succeeds; wrong hostname and untrusted certificate fail. They do **not** connect to DigitalOcean or validate its network/grant settings. The native integration suite continues to execute migrations and operations against PostgreSQL 18.

DigitalOcean documents [verified PostgreSQL connections](https://docs.digitalocean.com/products/databases/postgresql/how-to/connect/), [supported database versions](https://docs.digitalocean.com/products/databases/version-support-policy/) and the [App Platform interface/port requirement](https://docs.digitalocean.com/products/app-platform/how-to/manage-services/). Reviewed 17 December 2026; recheck account/region details when rollout is authorized.
