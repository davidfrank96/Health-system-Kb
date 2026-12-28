# 0011 · Keep version evidence separate from monitored services

28 December 2026 · Approved manual inventory scope

Service records feed monitoring totals and reports. Creating service rows for equipment or each firmware update would distort both. Keep stable assets in the same PostgreSQL database with separate shared release targets and one current observation per assigned component. Existing staff sessions, environment memberships, revision checks, audit events and migrations remain the control points.

Compute status at read time. A release mismatch alone cannot establish update direction. Source evidence expires after 30 days and the existing job has no new work. Summaries must inspect the matching components even when only one page is displayed. The local workload and remaining limitations are recorded in the [feature report](../reports/asset-management.md).

This scope retains mutation receipts and current evidence. A complete historical version ledger, discovery, security assessment, automated patching or live version lookup would each require a separate decision. Any future read-only integration must have its own approval and must preserve core health monitoring capacity.
