import { expect, test, type Page } from "@playwright/test";
import { login } from "../support/login";
import { testClient } from "../support/approved-db.mjs";

const environment = "development",
	assets = "/api/v1/assets",
	targets = "/api/v1/asset-release-targets";
const at = (days = 0) =>
	new Date(Date.now() - days * 86400000 - 60000).toISOString();
const identity = (key: string, name = key, type = "hardware") => ({
	environment,
	inventoryKey: key,
	name,
	type,
	owner: "Platform team",
});
const release = (supportedVersion: string) => ({
	supportedVersion,
	verifiedAt: at(),
	evidenceReference: "Vendor release notes",
});
const observed = (
	installedVersion: string | null,
	finding?: string,
	days = 0,
) => ({
	environment,
	installedVersion,
	observedAt: at(days),
	evidenceReference: "Manual inventory record",
	targetVersion: 1,
	confirmation: finding
		? { finding, reason: "Confirmed against release notes" }
		: null,
});
async function client(page: Page, role: string) {
	await login(page, role);
	await expect(
		page.getByRole("heading", { name: "Overview", exact: true }),
	).toBeVisible();
	const api = page.request;
	const me = await api.get("/api/v1/me");
	const headers = {
		origin: new URL(me.url()).origin,
		"X-CSRF-Token": me.headers()["x-csrf-token"],
	};
	const write = (
		url: string,
		data: unknown,
		version?: number,
		key: string = crypto.randomUUID(),
	) =>
		api.fetch(url, {
			method: version ? "PATCH" : "POST",
			data,
			headers: {
				...headers,
				"Idempotency-Key": key,
				...(version ? { "If-Match": `"${version}"` } : {}),
			},
		});
	async function save(url: string, data: unknown, version?: number) {
		const res = await write(url, data, version);
		expect(res.status(), await res.text()).toBe(version ? 200 : 201);
		return res.json();
	}
	async function get(url: string, query = "") {
		const res = await api.get(`${url}?environment=${environment}${query}`);
		expect(res.status(), await res.text()).toBe(200);
		expect(res.headers()["cache-control"]).toContain("no-store");
		return res.json();
	}
	return { get, save, write, headers };
}

test("asset rows keep one accessible status and all seven fields across desktop and mobile", async ({
	page,
}, info) => {
	const admin = await client(page, "admin");
	const prefix = info.project.name === "mobile" ? "MOB" : "LAB";
	const rows = [
		["Atlas workstation", "hardware", "Operating system", "15.4", "15.4"],
		["Build runner", "hosted_resource", "Runtime", "22.12", "22.16", "update"],
		["Client portal", "deployed_build", "Build", "3.7.1", "3.8.0", "review"],
		["Design laptop", "hardware", "Firmware", "8.2", "8.2"],
		[
			"Metrics database",
			"hosted_resource",
			"Database",
			"17.3",
			"17.4",
			"update",
		],
		["Office gateway", "hardware", "Firmware", "4.1", "4.1", "stale"],
		["Reporting agent", "software", "Package", "2.6.1", "2.6.1"],
		["Staff console", "deployed_build", "Build", "1.9.0", "1.9.0"],
	];
	const serviceCount = (await admin.get("/api/v1/status/overview")).counts
		.total;
	for (const [
		index,
		[name, type, component, installed, supported, finding],
	] of rows.entries()) {
		const a = await admin.save(
			assets,
			identity(`${prefix}-00${index + 1}`, name, type),
		);
		const t = await admin.save(targets, {
			environment,
			product: name,
			channel: prefix,
			component,
			release: release(supported),
		});
		await admin.save(
			`${assets}/${a.id}`,
			{ environment, targetId: t.id, assigned: true },
			1,
		);
		await admin.save(
			`${assets}/${a.id}/observations/${t.id}`,
			observed(
				installed,
				finding === "stale" ? undefined : finding,
				finding === "stale" ? 31 : 2,
			),
			1,
		);
	}
	expect((await admin.get("/api/v1/status/overview")).counts.total).toBe(
		serviceCount,
	);
	await page.goto("/asset-management");
	const table = page.getByRole("table", { name: "Assets" });
	await expect(table).toBeVisible();
	if ((await table.locator("tbody tr").count()) !== 8) {
		await page.getByLabel("Search assets").fill(prefix + "-00");
		await page.getByRole("button", { name: "Search", exact: true }).click();
	}
	await expect(table.locator("tbody tr")).toHaveCount(8);
	await expect(page.locator(".asset-summary small")).toHaveText([
		"Total assets",
		"Update available",
		"Needs review",
		"Unknown / stale",
	]);
	await expect(page.locator(".asset-summary strong")).toHaveText([
		"8",
		"2",
		"1",
		"1",
	]);
	await expect(table.getByRole("columnheader")).toHaveText([
		"Asset",
		"Type",
		"Environment",
		"Installed Version",
		"Latest Supported Version",
		"Status",
		"Last Updated",
	]);
	await expect(table.locator(".health")).toHaveText([
		"Current",
		"Update available",
		"Needs review",
		"Current",
		"Update available",
		"Unknown / stale",
		"Current",
		"Current",
	]);
	const trigger = table.getByRole("button", { name: "Build runner" });
	for (const action of ["Close", "Escape"]) {
		await trigger.focus();
		await page.keyboard.press("Enter");
		const dialog = page.getByRole("dialog", { name: "Build runner" });
		await expect(dialog).toBeVisible();
		if (action === "Escape") await page.keyboard.press("Escape");
		else await dialog.getByRole("button", { name: "Close" }).click();
		await expect(trigger).toBeFocused();
	}
	const region = page.getByRole("region", { name: "Asset table" });
	for (const width of info.project.name === "desktop"
		? [1440, 1024, 768]
		: [360, 320]) {
		await page.setViewportSize({ width, height: width > 600 ? 930 : 800 });
		await page.evaluate(() => window.scrollTo(0, 0));
		expect(
			await page.evaluate(
				() => document.documentElement.scrollWidth <= innerWidth,
			),
		).toBe(true);
		expect(
			await page
				.locator(".asset-summary article")
				.evaluateAll(
					(els) => new Set(els.map((el) => el.getBoundingClientRect().x)).size,
				),
		).toBe(width > 1050 ? 4 : 2);
		expect(await region.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(
			width === 1024,
		);
		const active = page
			.getByRole("navigation", { name: "Workspace" })
			.getByRole("link", { name: "Asset Management" });
		await expect(active).toBeInViewport({ ratio: 0.99 });
		await page.screenshot({
			path: `output/playwright/assets-${width}.png`,
			fullPage: true,
		});
		if (width <= 800) {
			const first = table.locator("tbody tr").first();
			await expect(first.getByRole("rowheader")).toContainText(
				"Atlas workstation",
			);
			await expect(first.locator(".asset-caption")).toHaveText([
				"Installed",
				"Latest supported",
				"Last updated",
			]);
			await expect(first.locator("time")).toBeVisible();
			await expect(first.getByRole("cell", { name: "Current" })).toBeVisible();
			expect(
				await first.evaluate((row) =>
					Array.from(row.querySelectorAll("th, td, .asset-caption")).every(
						(el) => {
							const rect = el.getBoundingClientRect();
							return (
								rect.width > 0 && rect.left >= 0 && rect.right <= innerWidth
							);
						},
					),
				),
			).toBe(true);
		} else if (width === 1024) {
			await region.focus();
			await page.keyboard.press("ArrowRight");
			await expect
				.poll(() => region.evaluate((el) => el.scrollLeft))
				.toBeGreaterThan(0);
			await region.evaluate((el) => {
				el.scrollLeft = el.scrollWidth;
			});
			await expect(
				table.getByRole("columnheader", { name: "Last Updated" }),
			).toBeInViewport();
			await expect(
				table.getByRole("button", { name: "Atlas workstation" }),
			).toBeInViewport();
			await region.evaluate((el) => {
				const status = el.querySelector("tbody tr .health");
				const first = el.querySelector("tbody th");
				if (status && first)
					el.scrollLeft +=
						status.getBoundingClientRect().left -
						first.getBoundingClientRect().right -
						10;
			});
			expect(
				await table
					.locator("tbody tr")
					.first()
					.evaluate((row) => {
						const [asset, , , , , status] = Array.from(row.children);
						return (
							asset.getBoundingClientRect().right <=
							status.children[0].getBoundingClientRect().left
						);
					}),
			).toBe(true);
			await region.evaluate((el) => {
				el.scrollLeft = 0;
			});
		}
	}
	await page
		.getByRole("combobox", { name: "Status", exact: true })
		.selectOption("review");
	await expect(table.locator("tbody tr")).toHaveCount(1);
	await expect(page.locator(".asset-summary strong")).toHaveText([
		"1",
		"0",
		"1",
		"0",
	]);
	await page
		.getByRole("combobox", { name: "Type", exact: true })
		.selectOption("software");
	await expect(page.getByText("No assets match these filters.")).toBeVisible();
});

test("admin creates and assigns evidence, operator observes, viewer reads the saved record", async ({
	page,
}) => {
	const k = "Device-" + crypto.randomUUID().slice(0, 8);
	await client(page, "admin");
	await page.goto("/asset-management");
	await page.getByRole("button", { name: "Add asset" }).click();
	const dialog = page.getByRole("dialog");
	await dialog.getByLabel("Asset name").fill(k);
	await dialog.getByLabel("Inventory ID").fill(k);
	await dialog.getByRole("button", { name: "Save asset" }).click();
	const open = () => page.getByRole("button", { name: k, exact: true }).click();
	await open();
	await dialog.getByText("Assign a component").click();
	await dialog.getByText("Create shared release target").click();
	await dialog.getByLabel("Product or model").fill(k);
	await dialog.getByLabel("Component", { exact: true }).fill("OS");
	await dialog.getByLabel("Release channel").fill("Stable");
	await dialog.getByLabel("Latest supported version").fill("A.2");
	await dialog.getByLabel("Verified at (UTC)").fill(at().slice(0, 16));
	await dialog.getByLabel("Release evidence reference").fill("Release note");
	await dialog.getByRole("button", { name: "Create target" }).click();
	await expect(dialog.getByText("Saved.")).toBeVisible();
	await dialog.getByText("Assign a component").click();
	await dialog
		.getByLabel("Existing release target")
		.selectOption({ label: `${k} · OS · Stable` });
	await dialog.getByRole("button", { name: "Assign component" }).click();
	await expect(dialog.getByText("No installed evidence")).toBeVisible();
	await page.keyboard.press("Escape");
	await page.reload();
	await expect(page.getByRole("row").filter({ hasText: k })).toContainText(
		"Unknown / stale",
	);
	await client(page, "operator");
	await page.goto("/asset-management");
	await expect(page.getByRole("button", { name: "Add asset" })).toHaveCount(0);
	await open();
	await expect(dialog.getByText("Edit shared release")).toHaveCount(0);
	await dialog.getByText("Record observation").click();
	await dialog.getByLabel(/Installed version/).fill("A.1");
	await dialog.getByLabel("Observed at (UTC)").fill(at().slice(0, 16));
	await dialog
		.getByLabel("Installed evidence reference")
		.fill("Device register");
	await dialog.getByLabel("Manual confirmation").selectOption("update");
	await dialog
		.getByLabel("Reason for confirmation")
		.fill("Verified newer release");
	await dialog.getByRole("button", { name: "Save observation" }).click();
	await expect(dialog.getByText("Device register")).toBeVisible();
	await dialog.getByRole("button", { name: "Close" }).click();
	await client(page, "viewer");
	await page.goto("/asset-management");
	await expect(page.getByRole("row").filter({ hasText: k })).toContainText(
		"Update available",
	);
	await open();
	await expect(dialog.getByText("Device register")).toBeVisible();
	await expect(dialog.getByText("Record observation")).toHaveCount(0);
	await expect(dialog.getByText("Edit asset")).toHaveCount(0);
	expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
		true,
	);
});

test("role checks, hidden resources, strict requests and replay isolation apply to the real API", async ({
	page,
	request,
}) => {
	expect(
		(await request.get(assets + "?environment=development")).status(),
	).toBe(401);
	const db = await testClient("migrator");
	try {
		const fixture = (
			await db.query(
				"SELECT asset_id,target_id FROM asset_evidence WHERE evidence_reference='asset-restore-proof'",
			)
		).rows[0];
		const admin = await client(page, "admin");
		const record = identity(crypto.randomUUID());
		const key = crypto.randomUUID();
		const results = await Promise.all([
			admin.write(assets, record, undefined, key),
			admin.write(assets, record, undefined, key),
		]);
		expect(results.map((r) => r.status())).toEqual([201, 201]);
		const a = await results[0].json();
		expect(await results[1].json()).toEqual(a);
		expect(
			(
				await db.query(
					"SELECT count(*)::int AS n FROM audit_events WHERE request_key=$1 AND environment='development'",
					[key],
				)
			).rows[0].n,
		).toBe(1);
		expect(
			(
				await admin.write(
					assets,
					{ ...record, name: "Changed" },
					undefined,
					key,
				)
			).status(),
		).toBe(409);
		expect(
			(
				await admin.write(
					assets,
					{ ...record, environment: "staging" },
					undefined,
					key,
				)
			).status(),
		).toBe(403);
		expect(
			(
				await admin.write(assets, {
					...record,
					inventoryKey: " " + record.inventoryKey.toUpperCase() + " ",
				})
			).status(),
		).toBe(409);
		expect(
			(await admin.write(assets, { ...record, enabled: true })).status(),
		).toBe(400);
		expect(
			(
				await admin.write(assets, { ...record, owner: "z".repeat(66000) })
			).status(),
		).toBe(413);
		expect((await page.request.post(assets, { data: record })).status()).toBe(
			403,
		);
		expect(
			(
				await page.request.patch(`${assets}/${a.id}`, {
					headers: { ...admin.headers, "Idempotency-Key": crypto.randomUUID() },
					data: record,
				})
			).status(),
		).toBe(400);
		for (const url of [assets, targets]) {
			expect(
				(await page.request.get(url + "?environment=staging")).status(),
			).toBe(403);
			expect(JSON.stringify(await admin.get(url))).not.toContain(
				"restore-proof",
			);
		}
		for (const id of [fixture.asset_id, crypto.randomUUID()]) {
			const res = await page.request.get(
				`${assets}/${id}?environment=development`,
			);
			expect(res.status()).toBe(404);
			expect(await res.json()).toMatchObject({ code: "not_found" });
			expect((await admin.write(`${assets}/${id}`, record, 1)).status()).toBe(
				404,
			);
		}
		expect(
			(
				await admin.write(
					`${assets}/${a.id}`,
					{ environment, targetId: fixture.target_id, assigned: true },
					1,
				)
			).status(),
		).toBe(404);
		expect(
			(
				await admin.write(
					`${targets}/${fixture.target_id}`,
					{ environment, release: null },
					1,
				)
			).status(),
		).toBe(404);
		await page.goto("/asset-management?environment=staging");
		await expect(
			page.getByRole("heading", { name: "Access denied" }),
		).toBeVisible();
		for (const role of ["viewer", "operator"]) {
			const limited = await client(page, role);
			expect((await limited.write(assets, record)).status()).toBe(403);
			expect(
				(await limited.write(`${assets}/${a.id}`, record, 1)).status(),
			).toBe(403);
			expect((await limited.write(targets, { environment })).status()).toBe(
				403,
			);
			expect(
				(
					await limited.write(
						`${targets}/${fixture.target_id}`,
						{ environment, release: null },
						1,
					)
				).status(),
			).toBe(403);
			expect(
				(
					await limited.write(
						`${assets}/${fixture.asset_id}/observations/${fixture.target_id}`,
						observed("1"),
						1,
					)
				).status(),
			).toBe(role === "viewer" ? 403 : 404);
		}
	} finally {
		await db.end();
	}
});

test("rollup, source changes, stale writers and scoped pagination cannot double count components", async ({
	page,
}) => {
	const admin = await client(page, "admin");
	const k = crypto.randomUUID(),
		filter = "&q=" + k;
	const a = await admin.save(assets, identity(k)),
		path = `${assets}/${a.id}`;
	const b = await admin.save(assets, identity(k + "2"));
	const create = (component: string) =>
		admin.save(targets, {
			environment,
			product: k,
			component,
			channel: "default",
			release: release("2"),
		});
	const os = await create("OS"),
		firmware = await create("Firmware");
	const assign = (targetId: string) => ({
		environment,
		targetId,
		assigned: true,
	});
	await admin.save(path, assign(os.id), 1);
	await admin.save(path, assign(firmware.id), 2);
	await admin.save(`${assets}/${b.id}`, assign(os.id), 1);
	expect((await admin.write(path, assign(os.id), 3)).status()).toBe(409);
	const observation = `${path}/observations/`;
	await admin.save(observation + os.id, observed("2"), 1);
	const first = async () =>
		(await admin.get(assets, filter)).items.find(
			(r: { id: string }) => r.id === a.id,
		);
	expect(await first()).toMatchObject({
		status: "unknown",
		component: "Firmware",
	});
	await admin.save(observation + firmware.id, observed("2"), 1);
	expect((await first()).status).toBe("current");
	await admin.save(observation + firmware.id, observed("1"), 2);
	expect((await first()).status).toBe("unknown");
	await admin.save(observation + firmware.id, observed("1", "update"), 3);
	expect(await first()).toMatchObject({
		status: "update",
		component: "Firmware",
		installedVersion: "1",
		supportedVersion: "2",
	});
	await admin.save(observation + os.id, observed("1", "review"), 2);
	expect(await first()).toMatchObject({ status: "review", component: "OS" });
	const second = `${assets}/${b.id}/observations/${os.id}`;
	await admin.save(second, observed("1", "update"), 1);
	const one = await admin.get(assets, filter + "&limit=1");
	expect(one.totals).toEqual({ total: 2, review: 1, update: 1, unknown: 0 });
	expect(one.items).toHaveLength(1);
	const two = await admin.get(
		assets,
		filter + "&limit=1&cursor=" + one.nextCursor,
	);
	expect(two.totals).toEqual(one.totals);
	expect(two.items[0].id).not.toBe(one.items[0].id);
	expect(two.nextCursor).toBeNull();
	for (const bad of [
		"&limit=1&cursor=" + one.nextCursor,
		"&limit=101",
		"&type=other",
		"&status=bad",
	]) {
		expect(
			(
				await page.request.get(assets + "?environment=development" + bad)
			).status(),
		).toBe(400);
	}
	await admin.save(
		`${targets}/${os.id}`,
		{ environment, release: release("3") },
		1,
	);
	expect((await admin.get(assets, filter)).totals).toEqual({
		total: 2,
		review: 0,
		update: 1,
		unknown: 1,
	});
	expect((await admin.write(second, observed("1", "review"), 2)).status()).toBe(
		409,
	);
	expect(
		(
			await admin.write(
				second,
				{ ...observed("3", "update"), targetVersion: 2 },
				2,
			)
		).status(),
	).toBe(400);
	expect(
		(
			await admin.write(
				second,
				{ ...observed("3"), observedAt: "2999-01-01T00:00:00Z" },
				2,
			)
		).status(),
	).toBe(400);
	const removal = {
		environment,
		targetId: firmware.id,
		assigned: false,
		observationVersion: 4,
	};
	expect(
		(
			await admin.write(path, { ...removal, observationVersion: 3 }, 3)
		).status(),
	).toBe(409);
	await admin.save(path, removal, 3);
	expect(
		(await admin.write(observation + firmware.id, observed("1"), 4)).status(),
	).toBe(404);
	await admin.save(path, assign(firmware.id), 4);
	expect(
		(await admin.write(observation + firmware.id, observed("1"), 4)).status(),
	).toBe(409);
	const race = await Promise.all(
		["A", "B"].map((name) => admin.write(path, identity(k, name), 5)),
	);
	expect(race.map((r) => r.status()).sort()).toEqual([200, 409]);
	expect((await admin.get(path)).version).toBe(6);
});

test("one staff member has distinct permissions and replay keys per environment", async ({
	page,
}) => {
	const db = await testClient("migrator");
	const issuer = process.env.KBEAN_TEST_ISSUER;
	const key = crypto.randomUUID();
	try {
		const actor = (
			await db.query(
				"SELECT id FROM users WHERE issuer=$1 AND email='admin@example.invalid'",
				[issuer],
			)
		).rows[0].id;
		await db.query(
			"INSERT INTO memberships(user_id,environment,role) VALUES($1,'staging','admin')",
			[actor],
		);
		const admin = await client(page, "admin");
		const dev = identity(key);
		const stage = {
			...dev,
			environment: "staging",
			name: "Staging only " + key,
		};
		const a = await admin.write(assets, dev, undefined, key);
		const b = await admin.write(assets, stage, undefined, key);
		expect([a.status(), b.status()]).toEqual([201, 201]);
		const { id } = await b.json();
		expect(id).not.toBe((await a.json()).id);
		expect((await admin.get(assets, "&q=" + key)).totals.total).toBe(1);
		expect(
			(
				await page.request.get(`${assets}/${id}?environment=development`)
			).status(),
		).toBe(404);
		await db.query(
			"UPDATE memberships SET role='viewer' WHERE user_id=$1 AND environment='staging'",
			[actor],
		);
		expect((await admin.write(assets, stage, undefined, key)).status()).toBe(
			401,
		);
		const mixed = await client(page, "admin");
		expect((await mixed.write(assets, stage, undefined, key)).status()).toBe(
			403,
		);
		expect((await mixed.write(assets, dev, undefined, key)).status()).toBe(201);
		await page.goto("/asset-management?environment=staging");
		await expect(
			page.getByRole("button", { name: "Staging only " + key }),
		).toBeVisible();
		await expect(page.getByRole("button", { name: "Add asset" })).toHaveCount(
			0,
		);
		await page
			.getByRole("navigation", { name: "Environment" })
			.getByRole("link", { name: "development" })
			.click();
		await expect(page.getByRole("button", { name: "Add asset" })).toBeVisible();
		await expect(
			page.getByRole("button", { name: "Staging only " + key }),
		).toHaveCount(0);
	} finally {
		await db.query(
			"DELETE FROM memberships WHERE environment='staging' AND user_id IN (SELECT id FROM users WHERE issuer=$1 AND email='admin@example.invalid')",
			[issuer],
		);
		await db.end();
	}
});

test("long asset labels and versions stay readable and paging preserves inventory totals", async ({
	page,
}) => {
	const admin = await client(page, "admin");
	const k = crypto.randomUUID(),
		name = "A".repeat(120),
		version = "v".repeat(100);
	const a = await admin.save(assets, identity(k, name));
	const t = await admin.save(targets, {
		environment,
		product: k,
		component: "Build",
		channel: "daily",
		release: release(version),
	});
	await admin.save(
		`${assets}/${a.id}`,
		{ environment, targetId: t.id, assigned: true },
		1,
	);
	await admin.save(
		`${assets}/${a.id}/observations/${t.id}`,
		observed(version),
		1,
	);
	const db = await testClient("migrator");
	try {
		await db.query(
			"INSERT INTO assets(environment,inventory_key,name,type) SELECT 'development',$1||i,'Test machine '||i,'hardware' FROM generate_series(1,50) i",
			[k],
		);
		await page.goto("/asset-management");
		const input = page.getByLabel("Search assets");
		await input.fill(k);
		await input.press("Enter");
		await expect(page.locator(".asset-summary strong")).toHaveText([
			"51",
			"0",
			"0",
			"50",
		]);
		await expect(page.locator("tbody tr")).toHaveCount(50);
		await expect(page.getByRole("button", { name, exact: true })).toBeVisible();
		for (const width of [320, 360, 768, 1440]) {
			await page.setViewportSize({ width, height: 900 });
			expect(
				await page.evaluate(
					() =>
						document.documentElement.scrollWidth <= innerWidth &&
						Array.from(
							document.querySelectorAll(
								"tbody tr:first-child :is(th,td,button)",
							),
						).every((el) => el.scrollWidth <= el.clientWidth + 1),
				),
			).toBe(true);
		}
		await page.getByRole("button", { name: "Next page" }).click();
		await expect(page.locator("tbody tr")).toHaveCount(1);
		await expect(page.locator(".asset-summary strong")).toHaveText([
			"51",
			"0",
			"0",
			"50",
		]);
		await page.getByRole("button", { name: "First page" }).click();
		await expect(page.locator("tbody tr")).toHaveCount(50);
	} finally {
		await db.query(
			"DELETE FROM assets WHERE environment='development' AND inventory_key LIKE $1 AND id<>$2",
			[k + "%", a.id],
		);
		await db.end();
	}
});

test("an asset read timeout leaves monitoring available and retry recovers", async ({
	page,
}) => {
	await client(page, "viewer");
	const db = await testClient("migrator");
	try {
		await db.query("BEGIN");
		await db.query("LOCK TABLE assets IN ACCESS EXCLUSIVE MODE");
		await page.goto("/asset-management");
		await expect(page.getByText("Loading evidence…")).toBeVisible();
		expect(
			(
				await page.request.get(
					"/api/v1/status/overview?environment=development",
				)
			).status(),
		).toBe(200);
		await expect(page.getByRole("main").getByRole("alert")).toContainText(
			"Evidence could not be loaded.",
			{ timeout: 10000 },
		);
		await expect(page.locator(".asset-summary strong")).toHaveText([
			"—",
			"—",
			"—",
			"—",
		]);
	} finally {
		await db.query("ROLLBACK");
		await db.end();
	}
	await page.getByRole("button", { name: "Retry", exact: true }).click();
	await expect(page.locator(".asset-summary strong").first()).toHaveText(
		/^\d+$/,
	);
});
