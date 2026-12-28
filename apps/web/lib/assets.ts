import type { NextRequest } from "next/server";
import type { PoolClient } from "pg";
import { z } from "zod";
import { audited } from "./audit";
import { paging, revision } from "./operations";
import {
	boundedBody,
	environment,
	HttpError,
	roleFor,
	type Staff,
	type Environment,
} from "./security";

const label = (max: number) =>
	z
		.string()
		.trim()
		.min(1)
		.max(max)
		.refine((s) => !s.includes("\0"));
const versionLabel = label(100).refine(
	(s) => !/^(unknown|n\/a|none|null|unverified|[-–—?]+)$/i.test(s),
);
const sourceTime = z.iso.datetime().refine((s) => Date.parse(s) <= Date.now());
const assetType = z.enum([
	"hardware",
	"hosted_resource",
	"software",
	"deployed_build",
]);
const status = z.enum(["current", "review", "update", "unknown"]);
export const assetInput = z.strictObject({
	environment,
	inventoryKey: label(100),
	name: label(120),
	type: assetType,
	owner: label(120).nullable(),
});
const assignment = z.discriminatedUnion("assigned", [
	z.strictObject({
		environment,
		targetId: z.uuid(),
		assigned: z.literal(true),
	}),
	z.strictObject({
		environment,
		targetId: z.uuid(),
		assigned: z.literal(false),
		observationVersion: z.int().positive(),
	}),
]);
const releaseEvidence = z.strictObject({
	supportedVersion: versionLabel,
	verifiedAt: sourceTime,
	evidenceReference: label(500),
});
export const targetInput = z.strictObject({
	environment,
	product: label(120),
	component: label(80),
	channel: label(80),
	release: releaseEvidence.nullable(),
});
const editRelease = targetInput.pick({ environment: true, release: true });
export const observationInput = z
	.strictObject({
		environment,
		installedVersion: versionLabel.nullable(),
		observedAt: sourceTime,
		evidenceReference: label(500),
		targetVersion: z.int().positive().max(999999999),
		confirmation: z
			.strictObject({
				finding: z.enum(["review", "update"]),
				reason: label(500),
			})
			.nullable(),
	})
	.refine((data) => !data.confirmation || data.installedVersion !== null);

const targetFields = `id,environment,product,component,channel,supported_version AS "supportedVersion",
 verified_at AS "verifiedAt",evidence_reference AS "evidenceReference",version`;
const assetFields = `id,environment,inventory_key AS "inventoryKey",name,type,owner_name AS owner,version`;

// One snapshot for the displayed pair, last edit and counts, including empty pages.
export async function listAssets(
	c: PoolClient,
	staff: Staff,
	q: URLSearchParams,
) {
	const env = environment.parse(q.get("environment"));
	roleFor(staff, env);
	const { limit, offset, page } = paging(q, staff, ["assets"]);
	const search = z
		.string()
		.trim()
		.max(120)
		.refine((s) => !s.includes("\0"))
		.parse(q.get("q") ?? "");
	const type = assetType.nullable().parse(q.get("type"));
	const filter = status.nullable().parse(q.get("status"));
	const {
		rows: [result],
	} = await c.query(
		`
 WITH inventory AS (
   SELECT DISTINCT ON (a.id) a.id,a.environment,a.inventory_key AS "inventoryKey",a.name,a.type,
     e.component,e.installed_version AS "installedVersion",e.supported_version AS "supportedVersion",
     coalesce(e.status,'unknown') AS status,
     greatest(a.updated_at,max(e.updated_at) OVER (PARTITION BY a.id)) AS "updatedAt"
   FROM assets a LEFT JOIN asset_evidence e ON (e.asset_id,e.environment)=(a.id,a.environment)
   WHERE a.environment=$1 AND ($2::text IS NULL OR a.type=$2)
     AND ($3::text='' OR strpos(lower(a.name),lower($3))>0 OR strpos(lower(a.inventory_key),lower($3))>0)
   ORDER BY a.id,CASE e.status WHEN 'review' THEN 1 WHEN 'update' THEN 2 WHEN 'unknown' THEN 3 ELSE 4 END,
     e.component,e.target_id
 ), matches AS (
   SELECT * FROM inventory WHERE $4::text IS NULL OR status=$4
 )
 SELECT count(*)::int AS total,
   count(*) FILTER(WHERE status='update')::int AS "update",
   count(*) FILTER(WHERE status='review')::int AS review,
   count(*) FILTER(WHERE status='unknown')::int AS unknown,
   ARRAY(SELECT to_jsonb(m) FROM matches m ORDER BY lower(name),id LIMIT $5 OFFSET $6) AS items
 FROM matches`,
		[env, type, search, filter, limit + 1, offset],
	);
	const { items, ...totals } = result;
	return { ...page(items), totals };
}

function required<T>(row: T | undefined) {
	if (!row) throw new HttpError(404, "not_found");
	return row;
}
function conflict(): never {
	throw new HttpError(409, "revision_conflict");
}

async function detail(c: PoolClient, env: Environment, id: string) {
	const { rows } = await c.query(
		`SELECT ${assetFields},
   ARRAY(SELECT jsonb_build_object(
     'targetId',target_id,'product',product,'component',component,'channel',channel,
     'supportedVersion',supported_version,'verifiedAt',verified_at,'releaseReference',release_reference,
     'targetVersion',release_version,'installedVersion',installed_version,'observedAt',observed_at,
     'evidenceReference',evidence_reference,'version',version,'status',status,'reason',reason)
   FROM asset_evidence WHERE asset_id=assets.id AND environment=$1 ORDER BY component,target_id) AS observations
   FROM assets WHERE environment=$1 AND id=$2`,
		[env, id],
	);
	return required(rows[0]);
}

async function saveAsset(
	c: PoolClient,
	raw: unknown,
	id: string | undefined,
	expected: number | null,
) {
	const b = (id ? assetInput.or(assignment) : assetInput).parse(raw);
	const env = b.environment;
	if (id) {
		const { rows } = await c.query(
			"SELECT version FROM assets WHERE environment=$1 AND id=$2 FOR UPDATE",
			[env, id],
		);
		if (required(rows[0]).version !== expected) conflict();
	}
	if ("targetId" in b) {
		required(
			(
				await c.query(
					"SELECT id FROM asset_release_targets WHERE environment=$1 AND id=$2",
					[env, b.targetId],
				)
			).rows[0],
		);
		const params = [env, id, b.targetId];
		const changed = b.assigned
			? await c.query(
					`INSERT INTO asset_observations(environment,asset_id,target_id) VALUES ($1,$2,$3)
     ON CONFLICT(asset_id,target_id) DO UPDATE SET assigned=true,updated_at=clock_timestamp(),version=asset_observations.version+1
     WHERE NOT asset_observations.assigned`,
					params,
				)
			: await c.query(
					`UPDATE asset_observations SET assigned=false,installed_version=NULL,observed_at=NULL,
     evidence_reference=NULL,recorded_by=NULL,finding=NULL,reason=NULL,target_version=NULL,version=version+1,updated_at=clock_timestamp()
     WHERE environment=$1 AND asset_id=$2 AND target_id=$3 AND assigned AND version=$4`,
					[...params, b.observationVersion],
				);
		if (!changed.rowCount) throw new HttpError(409, "assignment_conflict");
		return (
			await c.query(
				"UPDATE assets SET version=version+1,updated_at=clock_timestamp() WHERE environment=$1 AND id=$2 RETURNING id,version",
				[env, id],
			)
		).rows[0];
	}
	const values = [env, b.inventoryKey, b.name, b.type, b.owner];
	return (
		await c.query(
			id
				? "UPDATE assets SET inventory_key=$2,name=$3,type=$4,owner_name=$5,version=version+1,updated_at=clock_timestamp() WHERE environment=$1 AND id=$6 RETURNING id,version"
				: "INSERT INTO assets(environment,inventory_key,name,type,owner_name) VALUES($1,$2,$3,$4,$5) RETURNING id,version",
			id ? [...values, id] : values,
		)
	).rows[0];
}

async function saveTarget(
	c: PoolClient,
	raw: unknown,
	id: string | undefined,
	expected: number | null,
) {
	const create = id ? null : targetInput.parse(raw);
	const b = create ?? editRelease.parse(raw);
	const values = [
		b.environment,
		b.release?.supportedVersion,
		b.release?.verifiedAt,
		b.release?.evidenceReference,
	];
	if (create) {
		const { product, component, channel } = create;
		return (
			await c.query(
				`INSERT INTO asset_release_targets(environment,supported_version,verified_at,evidence_reference,product,component,channel)
   VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id,version`,
				[...values, product, component, channel],
			)
		).rows[0];
	}
	const { rows } = await c.query(
		"SELECT version FROM asset_release_targets WHERE environment=$1 AND id=$2 FOR UPDATE",
		[b.environment, id],
	);
	if (required(rows[0]).version !== expected) conflict();
	return (
		await c.query(
			`UPDATE asset_release_targets SET supported_version=$2,verified_at=$3,evidence_reference=$4,
   version=version+1,updated_at=clock_timestamp() WHERE environment=$1 AND id=$5 RETURNING id,version`,
			[...values, id],
		)
	).rows[0];
}

async function recordObservation(
	c: PoolClient,
	actor: string,
	raw: unknown,
	id: string,
	target: string,
	expected: number | null,
) {
	const b = observationInput.parse(raw);
	const { rows } = await c.query(
		`SELECT o.version,t.version AS release,t.supported_version
 FROM asset_observations o JOIN asset_release_targets t ON (t.id,t.environment)=(o.target_id,o.environment)
 WHERE o.environment=$1 AND o.asset_id=$2 AND o.target_id=$3 AND o.assigned FOR UPDATE OF o FOR SHARE OF t`,
		[b.environment, id, target],
	);
	const row = required(rows[0]);
	if (row.version !== expected || row.release !== b.targetVersion) conflict();
	if (
		b.confirmation &&
		(!row.supported_version ||
			(b.confirmation.finding === "update" &&
				b.installedVersion === row.supported_version))
	)
		throw new HttpError(400, "invalid_confirmation");
	return (
		await c.query(
			`UPDATE asset_observations SET installed_version=$4,observed_at=$5,evidence_reference=$6,
   recorded_by=$7,finding=$8,reason=$9,target_version=$10,version=version+1,updated_at=clock_timestamp()
   WHERE environment=$1 AND asset_id=$2 AND target_id=$3 RETURNING asset_id AS id,target_id AS "targetId",version`,
			[
				b.environment,
				id,
				target,
				b.installedVersion,
				b.observedAt,
				b.evidenceReference,
				actor,
				b.confirmation?.finding,
				b.confirmation?.reason,
				b.confirmation ? b.targetVersion : null,
			],
		)
	).rows[0];
}

export async function assetsRoute(
	req: NextRequest,
	c: PoolClient,
	staff: Staff,
	path: string[],
	headers: Headers,
) {
	const [resource, id, sub, target] = path,
		targets = resource === "asset-release-targets";
	const observation = !targets && path.length === 4 && sub === "observations";
	if (path.length > 2 && !observation) throw new HttpError(404, "not_found");
	if (id) z.uuid().parse(id);
	if (observation) z.uuid().parse(target);
	const q = req.nextUrl.searchParams;
	if (req.method === "GET") {
		const env = environment.parse(q.get("environment"));
		roleFor(staff, env);
		if (observation || (targets && id))
			throw new HttpError(405, "invalid_method");
		if (targets) {
			const { limit, offset, page } = paging(q, staff, path);
			const { rows } = await c.query(
				`SELECT ${targetFields} FROM asset_release_targets WHERE environment=$1
    ORDER BY product,component,channel,id LIMIT $2 OFFSET $3`,
				[env, limit + 1, offset],
			);
			return Response.json(page(rows), { headers });
		}
		return Response.json(
			id ? await detail(c, env, id) : await listAssets(c, staff, q),
			{ headers },
		);
	}
	if (req.method !== (id ? "PATCH" : "POST"))
		throw new HttpError(405, "invalid_method");
	if (req.headers.get("content-type")?.split(";")[0] !== "application/json")
		throw new HttpError(400, "expected_json");
	const raw = JSON.parse(await boundedBody(req));
	const env = environment.parse(raw?.environment);
	const role = roleFor(staff, env);
	if (role !== "admin" && !(role === "operator" && observation))
		throw new HttpError(403, "access_denied");
	const key = z
		.string()
		.regex(/^[\w-]{16,128}$/)
		.parse(req.headers.get("Idempotency-Key"));
	const expected = id ? revision(req) : null;
	// Authorize before replay. Scope the replay key to the environment, and return
	// only identifiers and revisions so retries never serve obsolete evidence.
	const result = await audited(
		c,
		staff.id,
		env,
		`${env}.${resource}.${observation ? "observe" : req.method}`,
		key,
		[path, expected, raw],
		() =>
			observation
				? recordObservation(c, staff.id, raw, id, target, expected)
				: targets
					? saveTarget(c, raw, id, expected)
					: saveAsset(c, raw, id, expected),
	);
	return Response.json(result, { status: id ? 200 : 201, headers });
}
