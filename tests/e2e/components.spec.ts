import { expect, test } from "@playwright/test";
import { sections } from "../../apps/web/components/sections";
import { availability } from "../../monitoring/model.mjs";
const fixture = "http://127.0.0.1:41790";
test("dashboard component navigates eight sections without page overflow", async ({
	page,
}) => {
	await page.route("**/api/v1/services?*", (r) =>
		r.fulfill({ json: { items: [], nextCursor: null } }),
	);
	await page.goto(`${fixture}/overview`);
	expect(sections.map((s) => s.slug)).toEqual([
		"overview",
		"application-status",
		"infrastructure-health",
		"qa-security",
		"incidents-maintenance",
		"reports-history",
		"settings-integrations",
		"asset-management",
	]);
	for (const section of sections) {
		const toggle = page.getByRole("button", {
			name: "Sections",
			expanded: false,
		});
		if (await toggle.isVisible()) await toggle.click();
		await page
			.getByRole("navigation", { name: "Workspace" })
			.getByRole("link", { name: section.name, exact: true })
			.click();
		await expect(
			page.getByRole("heading", { name: section.name, exact: true }),
		).toBeVisible();
		expect(
			await page.evaluate(
				() => document.documentElement.scrollWidth <= innerWidth,
			),
		).toBe(true);
	}
});
test("report coverage distinguishes partial, sufficient, missing and ineligible evidence", async ({
	page,
}) => {
	const samples = (known: number) =>
		availability({
			expected: 20,
			success: known,
			failure: 0,
			unknown: 20 - known,
			excluded: 4,
		});
	let summary = samples(18);
	await page.route("**/api/v1/reports/summary?*", (route) => {
		return route.fulfill({
			json: {
				start: "2026-01-01T00:00:00.000Z",
				end: "2026-01-02T00:00:00.000Z",
				generatedAt: "2026-01-02T00:05:00.000Z",
				availability: summary,
				sections: [],
				records: [],
			},
		});
	});
	await page.goto(`${fixture}/reports-history`);
	const measures = page.locator(".report-measures");
	await expect(measures.locator("strong")).toHaveText(["100.00%", "90.00%"]);
	await expect(measures.locator("small")).toHaveText([
		"18 successful out of 18 known service slots",
		"18 known out of 20 expected service slots",
	]);
	await expect(page.locator(".coverage-note")).toContainText("below 95%");
	await expect(measures.locator(".limited strong")).toHaveCSS(
		"color",
		"rgb(128, 84, 0)",
	);
	await expect(page.locator(".report-period time").last()).toHaveAttribute(
		"datetime",
		"2026-01-02T00:05:00.000Z",
	);
	summary = samples(19);
	await page.getByLabel("Report period").selectOption("weekly");
	await expect(measures.locator("strong")).toHaveText(["100.00%", "95.00%"]);
	await expect(page.locator(".coverage-note")).toHaveCount(0);
	summary = samples(0);
	await page.getByLabel("Report period").selectOption("daily");
	await expect(measures.locator("strong")).toHaveText(["Unavailable", "0.00%"]);
	await expect(page.locator(".coverage-note")).toContainText(
		"No known observations",
	);
	summary = availability();
	await page.getByLabel("Report period").selectOption("weekly");
	await expect(measures.locator("strong")).toHaveText([
		"Unavailable",
		"Unavailable",
	]);
	await expect(measures).toContainText("No eligible service slots");
	await expect(page.locator(".coverage-note")).toHaveCount(0);
});
test("inventory component handles loading, retry, empty state and a rejected edit", async ({
	page,
}) => {
	let release!: () => void;
	const gate = new Promise<void>((resolve) => {
		release = resolve;
	});
	let first = true;
	await page.route("**/api/v1/services?*", async (route) => {
		if (first) {
			first = false;
			await gate;
			await route.fulfill({
				status: 503,
				json: { code: "temporarily_unavailable" },
			});
		} else await route.fulfill({ json: { items: [], nextCursor: null } });
	});
	await page.goto(`${fixture}/settings-integrations`);
	await expect(page.getByText("Loading service inventory…")).toBeVisible();
	release();
	await expect(
		page.getByText("The service inventory could not be loaded."),
	).toBeVisible();
	await page.getByRole("button", { name: "Try again" }).click();
	await expect(page.getByText("No services registered")).toBeVisible();
	await page.route("**/api/v1/services", (r) =>
		r.fulfill({ status: 409, json: { code: "name_conflict" } }),
	);
	await page.getByRole("button", { name: "Add service" }).click();
	for (const [label, value] of [
		["Service name", "Fixture"],
		["Product", "Synthetic"],
		["Service owner", "Team"],
		["Evidence reference", "fixture reference"],
	])
		await page.getByLabel(label).fill(value);
	await page.getByRole("button", { name: "Save service" }).click();
	await expect(
		page.getByText("A service with this name already exists."),
	).toBeVisible();
});

test("assets show loading, retry, an empty result and access denial without stale counts", async ({
	page,
}) => {
	let release!: () => void;
	const gate = new Promise<void>((r) => {
		release = r;
	});
	let reads = 0;
	await page.route("**/api/v1/assets?*", async (route) => {
		reads++;
		if (reads === 1) {
			await gate;
			await route.fulfill({
				status: 503,
				json: { code: "temporarily_unavailable" },
			});
		} else if (reads === 2)
			await route.fulfill({
				json: {
					items: [],
					nextCursor: null,
					totals: { total: 0, update: 0, review: 0, unknown: 0 },
				},
			});
		else await route.fulfill({ status: 403, json: { code: "access_denied" } });
	});
	await page.goto(`${fixture}/asset-management`);
	await expect(page.getByText("Loading evidence…")).toBeVisible();
	release();
	await expect(page.getByRole("main").getByRole("alert")).toContainText(
		"Evidence could not be loaded.",
	);
	await page.getByRole("button", { name: "Retry" }).click();
	await expect(
		page.getByText("No assets registered in this environment."),
	).toBeVisible();
	await expect(page.locator(".asset-summary strong")).toHaveText([
		"0",
		"0",
		"0",
		"0",
	]);
	await page.getByRole("combobox", { name: "Type" }).selectOption("hardware");
	await expect(page.getByRole("main").getByRole("alert")).toContainText(
		"Access denied.",
	);
	await expect(page.locator(".asset-summary strong")).toHaveText([
		"—",
		"—",
		"—",
		"—",
	]);
});
