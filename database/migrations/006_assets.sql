-- Manual inventory is independent of monitored services and provider resources.
CREATE TABLE assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  environment environment_name NOT NULL,
  inventory_key varchar(100) NOT NULL CHECK (btrim(inventory_key) <> ''),
  name varchar(120) NOT NULL CHECK (btrim(name) <> ''),
  type text NOT NULL CHECK (type IN ('hardware','hosted_resource','software','deployed_build')),
  owner_name varchar(120),
  version int NOT NULL DEFAULT 1 CHECK (version > 0),
  updated_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  UNIQUE (id,environment)
);
CREATE UNIQUE INDEX assets_identity ON assets(environment,lower(btrim(inventory_key)));

CREATE TABLE asset_release_targets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  environment environment_name NOT NULL,
  product varchar(120) NOT NULL CHECK (btrim(product) <> ''),
  component varchar(80) NOT NULL CHECK (btrim(component) <> ''),
  channel varchar(80) NOT NULL CHECK (btrim(channel) <> ''),
  supported_version varchar(100),
  verified_at timestamptz,
  evidence_reference varchar(500),
  version int NOT NULL DEFAULT 1 CHECK (version > 0),
  updated_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  UNIQUE (id,environment),
  CHECK (num_nonnulls(supported_version,verified_at,evidence_reference) IN (0,3)),
  CHECK (btrim(supported_version) <> '' AND btrim(evidence_reference) <> '' AND verified_at <= updated_at)
);
CREATE UNIQUE INDEX asset_release_identity ON asset_release_targets
  (environment,lower(btrim(product)),lower(btrim(component)),lower(btrim(channel)));

-- An admin assigns a component before the first observation. Retain the row on
-- unassignment so a stale editor cannot write through a remove/reassign cycle.
CREATE TABLE asset_observations (
  asset_id uuid NOT NULL,
  target_id uuid NOT NULL,
  environment environment_name NOT NULL,
  assigned boolean NOT NULL DEFAULT true,
  installed_version varchar(100),
  observed_at timestamptz,
  evidence_reference varchar(500),
  recorded_by uuid REFERENCES users,
  finding text CHECK (finding IN ('update','review')),
  reason varchar(500),
  target_version int,
  version int NOT NULL DEFAULT 1 CHECK (version > 0),
  updated_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (asset_id,target_id),
  FOREIGN KEY (asset_id,environment) REFERENCES assets(id,environment),
  FOREIGN KEY (target_id,environment) REFERENCES asset_release_targets(id,environment),
  CHECK (num_nonnulls(observed_at,evidence_reference,recorded_by) IN (0,3)),
  CHECK (installed_version IS NULL OR (btrim(installed_version) <> '' AND observed_at IS NOT NULL)),
  CHECK (btrim(evidence_reference) <> '' AND observed_at <= updated_at),
  CHECK (num_nonnulls(finding,reason,target_version) IN (0,3)),
  CHECK (finding IS NULL OR (installed_version IS NOT NULL AND btrim(reason) <> '' AND target_version > 0))
);
CREATE INDEX asset_observations_scope ON asset_observations(environment,target_id) WHERE assigned;

-- One source of truth for list, counts and details. A mismatch alone says
-- nothing about ordering. Decisions expire when the release evidence changes.
CREATE VIEW asset_evidence WITH (security_invoker=true) AS
SELECT o.asset_id, o.target_id, o.environment, o.version, o.installed_version,
  o.observed_at, o.evidence_reference, o.recorded_by, t.product,t.component,t.channel,
  t.supported_version, t.verified_at, t.evidence_reference AS release_reference,
  t.version AS release_version, greatest(o.updated_at,t.updated_at) AS updated_at,
  CASE WHEN o.target_version=t.version THEN o.reason END AS reason,
  CASE
    WHEN o.installed_version IS NULL OR t.supported_version IS NULL
      OR o.observed_at <= now()-interval '720 hours' OR t.verified_at <= now()-interval '720 hours'
      OR o.observed_at > now() OR t.verified_at > now() THEN 'unknown'
    WHEN o.target_version=t.version AND o.finding='review' THEN 'review'
    WHEN o.installed_version=t.supported_version THEN 'current'
    WHEN o.target_version=t.version AND o.finding='update' THEN 'update'
    ELSE 'unknown'
  END AS status
FROM asset_observations o JOIN asset_release_targets t
  ON (t.id,t.environment)=(o.target_id,o.environment) WHERE o.assigned;

DO $grants$
DECLARE w text := current_database() || '_web';
BEGIN
  EXECUTE format('GRANT SELECT ON assets,asset_release_targets,asset_observations,asset_evidence TO %I',w);
  EXECUTE format('GRANT INSERT(environment,inventory_key,name,type,owner_name),
    UPDATE(inventory_key,name,type,owner_name,version,updated_at) ON assets TO %I',w);
  EXECUTE format('GRANT INSERT(environment,product,component,channel,supported_version,verified_at,evidence_reference),
    UPDATE(supported_version,verified_at,evidence_reference,version,updated_at) ON asset_release_targets TO %I',w);
  EXECUTE format('GRANT INSERT(asset_id,target_id,environment),
    UPDATE(assigned,installed_version,observed_at,evidence_reference,recorded_by,finding,reason,target_version,version,updated_at)
    ON asset_observations TO %I',w);
END $grants$;
