import { expect, test } from "vitest";
import { testClient } from "../support/approved-db.mjs";

test("asset identity, grants, environment FKs and assignment uniqueness are enforced by PostgreSQL", async () => {
	const c = await testClient();
	try {
		await c.query("BEGIN");
		const asset = (
			await c.query(
				"INSERT INTO assets(environment,inventory_key,name,type) VALUES('development','Unit-01','Unit','hardware') RETURNING id",
			)
		).rows[0];
		const target = (
			await c.query(
				"INSERT INTO asset_release_targets(environment,product,component,channel) VALUES('development','Fixture','OS','stable') RETURNING id",
			)
		).rows[0];
		await c.query(
			"INSERT INTO asset_observations(asset_id,target_id,environment) VALUES($1,$2,'development')",
			[asset.id, target.id],
		);
		expect(
			(
				await c.query("SELECT status FROM asset_evidence WHERE asset_id=$1", [
					asset.id,
				])
			).rows,
		).toEqual([{ status: "unknown" }]);
		for (const [sql, code] of [
			[
				"INSERT INTO assets(environment,inventory_key,name,type) VALUES('development',' unit-01 ','Other','software')",
				"23505",
			],
			[
				"INSERT INTO asset_release_targets(environment,product,component,channel) VALUES('development','fixture','os','Stable')",
				"23505",
			],
			[
				"INSERT INTO asset_observations(asset_id,target_id,environment) VALUES($1,$2,'development')",
				"23505",
			],
			[
				"INSERT INTO asset_observations(asset_id,target_id,environment) SELECT $1,id,'development' FROM asset_release_targets WHERE environment='staging'",
				"23503",
			],
			["UPDATE assets SET environment='production'", "42501"],
			["UPDATE asset_release_targets SET product='reassigned'", "42501"],
			["DELETE FROM asset_observations", "42501"],
			[
				"INSERT INTO asset_release_targets(environment,product,component,channel,supported_version) VALUES('development','Fixture','OS','partial','1')",
				"23514",
			],
		]) {
			await c.query("SAVEPOINT negative");
			await expect(
				c.query(
					sql,
					sql.includes("$2")
						? [asset.id, target.id]
						: sql.includes("$1")
							? [asset.id]
							: [],
				),
			).rejects.toMatchObject({ code });
			await c.query("ROLLBACK TO SAVEPOINT negative");
		}
		expect(
			(
				await c.query(
					"SELECT has_table_privilege('kbean_test_collector','assets','SELECT') AS permitted",
				)
			).rows[0].permitted,
		).toBe(false);
	} finally {
		await c.query("ROLLBACK");
		await c.end();
	}
});

test("both source clocks expire at exactly 30 days and confirmations depend on the release revision", async () => {
	const c = await testClient("migrator");
	try {
		await c.query("BEGIN");
		const row = async () =>
			(
				await c.query(
					"SELECT status FROM asset_evidence WHERE evidence_reference='asset-restore-proof'",
				)
			).rows[0].status;
		expect(await row()).toBe("current");
		for (const [table, field] of [
			["asset_observations", "observed_at"],
			["asset_release_targets", "verified_at"],
		]) {
			for (const [hours, status] of [
				["719 hours 59 minutes 59 seconds", "current"],
				["720 hours", "unknown"],
				["721 hours", "unknown"],
				["0 hours", "current"],
			]) {
				await c.query(
					`UPDATE ${table} SET ${field}=now()-$1::interval,updated_at=now() WHERE environment='staging'`,
					[hours],
				);
				expect(await row()).toBe(status);
			}
		}
		await c.query(
			"UPDATE asset_observations SET installed_version='2' WHERE environment='staging'",
		);
		expect(await row()).toBe("unknown");
		await c.query(
			"UPDATE asset_observations SET finding='review',reason='Manual check',target_version=1 WHERE environment='staging'",
		);
		expect(await row()).toBe("review");
		await c.query(
			"UPDATE asset_release_targets SET version=version+1 WHERE environment='staging'",
		);
		expect(await row()).toBe("unknown");
	} finally {
		await c.query("ROLLBACK");
		await c.end();
	}
});
