import { expect, test } from "vitest";
import {
	assetInput,
	observationInput,
	targetInput,
} from "../../apps/web/lib/assets";
const environment = "development";
const source = {
	evidenceReference: "Manual check",
	observedAt: "2026-01-01T00:00:00Z",
};
const observation = {
	...source,
	environment,
	installedVersion: "1.2",
	targetVersion: 1,
	confirmation: null,
};

test("manual asset identities are bounded and strictly separated from evidence", () => {
	const asset = {
		environment,
		name: "Workstation",
		type: "hardware",
		owner: null,
		inventoryKey: "  WS-08 ",
	};
	expect(assetInput.parse(asset).inventoryKey).toBe("WS-08");
	for (const data of [
		{ ...asset, ...source },
		{ ...asset, type: "monitor" },
		{ ...asset, inventoryKey: " " },
		{ ...asset, name: "x".repeat(121) },
	])
		expect(assetInput.safeParse(data).success).toBe(false);
});
test("source timestamps, explicit unknowns and release ownership are validated", () => {
	expect(
		observationInput.safeParse({ ...observation, installedVersion: null })
			.success,
	).toBe(true);
	for (const fields of [
		{ installedVersion: "unknown" },
		{ installedVersion: "N/A" },
		{ supportedVersion: "2" },
		{ observedAt: "2999-01-01T00:00:00Z" },
		{ evidenceReference: " " },
		{ confirmation: { finding: "review", reason: "" } },
		{
			installedVersion: null,
			confirmation: { finding: "review", reason: "check" },
		},
	]) {
		expect(
			observationInput.safeParse({ ...observation, ...fields }).success,
		).toBe(false);
	}
});
test("a target may await evidence but partial evidence is rejected", () => {
	const target = {
		environment,
		product: "Model",
		component: "Firmware",
		channel: "stable",
		release: null,
	};
	expect(targetInput.safeParse(target).success).toBe(true);
	expect(
		targetInput.safeParse({ ...target, release: { supportedVersion: "3" } })
			.success,
	).toBe(false);
	expect(
		targetInput.safeParse({
			...target,
			release: {
				supportedVersion: "3",
				verifiedAt: source.observedAt,
				evidenceReference: "record",
			},
		}).success,
	).toBe(true);
});
