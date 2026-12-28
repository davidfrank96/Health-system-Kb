# Verified inventory and candidate services

**Verified monitored services/endpoints: 0.** These names come from the user brief; no target was probed or cloud account queried. They are not evidence of ownership, availability, instrumentation or free usage.

| Candidate | User-supplied context | Missing evidence |
| --- | --- | --- |
| INSSA Studio | Kbean application | Owner, exact HTTPS health URL, env and safe response rule |
| INSSA Discovery / inssa.us | Website candidate | Owner, canonical HTTPS target, env and permitted probe load |
| INSSA Life | Application/TV/API candidates | Exact service decomposition and approved targets |
| Kbean/KBM services | Other applications/admin services | Identity, owner, URLs and staff visibility |
| Existing DO resources | Droplets/App/database resources | IDs, region, existing metric agent, supported free metric routes/scopes |
| Azure Cosmos/API | Production mentioned previously | Resource/API type and cost evidence; manual by default |
| Firebase staging / production | Claimed staging/production Firebase | Project numbers/owners and eligible existing telemetry |
| GCP CDN/media/storage | Candidate infrastructure | Resources, descriptors, billing-account free allowance/headroom |
| Existing QA/security tools | QA plus Wazuh/Eramba references | Protocol, identity, no-cost access, suite schedules, safe reports |
| Hashio / Fusion | Product identity unknown | Exact vendor/product, no inferred API |
| New Health System hosting | Proposed only | Approved account/region/budget and later deployment evidence |

Per service: stable ID, name/product, environment, owner, criticality, provider/resource references, source evidence/date, verification/approval, authorized staff scope. Per endpoint: exact HTTPS/443 URL without secrets, safe expected response codes, approved by/at, enabled-at/disabled-at, 15m cadence, last check/success and known limitations. Separate production/staging service records even when hosts appear similar; deployment/test environment is a different concept.

Per integration: allowed resource/service mapping, metric names/units/aggregations/limits, existing instrumentation, credential reference, reviewed effective read grants, official pricing/date, shared account allowance and existing consumption/reserve, request/cardinality cap, review expiry, owner and enabled=false until approved. Manual source is always explicit. No status publication flags or publisher mappings in MVP.

Workflow: owner supplies minimal inventory and existing evidence → engineering verifies identities under authorized read-only/cost-safe scope → security reviews actual grants/targets → billing owner approves zero incremental cost and job load → explicitly enable eligible targets later. Missing evidence does not block documenting the design but blocks live activation. Do not install agents/enable exports/APIs or request broad production secrets to fill this template.

## Manual Asset Management

Open **Asset Management** in the private dashboard. Select an authorized environment in the workspace. The candidate list above is planning material. New inventory starts empty.

1. An administrator chooses **Add asset**, enters a stable inventory ID and name, chooses hardware, hosted resource, software or deployed build and optionally records an owner. Reuse that ID across upgrades. Record a deployed build against its stable deployment identity.
2. Select the asset name and open **Assign a component**. Choose an existing product or model, component and release channel. If needed, use **Create shared release target**, then reopen the assignment and select it. Leave **Verified release available** unchecked until there is evidence.
3. An operator or administrator selects **Record observation**. Enter the installed version, actual UTC observation time and an evidence reference. Leave the version blank when unknown. Use a short ticket or inventory reference without credentials or personal data. The application does not open these references.
4. Choose a confirmation only when the evidence establishes an applicable newer release or a required action. Record the reason. A new observation replaces the previous confirmation. Administrators can edit shared release evidence for every assigned asset in the environment. Removing an assignment clears its installed evidence and requires explicit confirmation.
5. Search by name or inventory ID. Type and status filters apply to the summary and the matching rows. On narrow screens, open **Sections** to reach Asset Management. Each row stacks the status, environment, type, versions and update date under or beside the asset name. Select the name to use the same actions as on desktop.

| Status | Meaning |
| --- | --- |
| Current | Both versions have fresh evidence and match exactly after trimming. |
| Update available | The installed and supported versions differ and staff confirmed that the supported one is a newer applicable release. |
| Needs review | Staff recorded a required action and its reason against the current evidence. |
| Unknown / stale | No component, incomplete evidence, either source at least 30 days old, or an unexplained difference. |

Missing or stale evidence overrides any prior confirmation for that component. A confirmed action takes priority over an exact match. A release revision invalidates earlier confirmations. Each asset contributes once, in priority order of Needs review, Update available, Unknown / stale, then Current. The row shows the component and version pair driving the result. Last Updated is the latest identity, assignment or applicable evidence edit. Opening a row shows source dates. Refreshing the list recomputes freshness without any scheduled work.

The cards count all matching assets across pages. The Current count is Total assets minus the other three cards. This inventory never enables a check, provisions a resource, downloads releases, scores security or patches a system.
