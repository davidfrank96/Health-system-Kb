import { request as httpRequest } from "node:http";
import { expect, test } from "@playwright/test";
import { login } from "../support/login";

test("an unfinished authenticated upload cannot lock out the session or hold the database pool", async ({
	page,
}) => {
	await login(page, "admin");
	await expect(
		page.getByRole("heading", { name: "Overview", exact: true }),
	).toBeVisible();
	const me = await page.request.get("/api/v1/me");
	const cookie = (await page.context().cookies()).find(
		(c) => c.name === "__Host-kbean_session",
	);
	if (!cookie) throw new Error("Missing fixture session");
	const origin = new URL(page.url()).origin;
	let upload!: ReturnType<typeof httpRequest>;
	const response = new Promise<number | undefined>((resolve, reject) => {
		upload = httpRequest(
			`${origin}/api/v1/services`,
			{
				method: "POST",
				headers: {
					Origin: origin,
					Cookie: `${cookie.name}=${cookie.value}`,
					"X-CSRF-Token": me.headers()["x-csrf-token"],
					"Content-Type": "application/json",
					"Content-Length": "1024",
					"Idempotency-Key": crypto.randomUUID(),
				},
			},
			(res) => {
				res.resume();
				resolve(res.statusCode);
			},
		);
		upload.on("error", reject);
		upload.write('{"name":"unfinished');
	});
	// Attach a handler immediately so a socket failure cannot become unhandled.
	void response.catch(() => {});
	try {
		await new Promise((resolve) => setTimeout(resolve, 300));
		expect(
			(await page.request.get("/api/v1/me", { timeout: 2000 })).status(),
		).toBe(200);
		expect(await response).toBe(408);
		expect((await page.request.get("/api/v1/me")).status()).toBe(200);
	} finally {
		upload.destroy();
	}
});
