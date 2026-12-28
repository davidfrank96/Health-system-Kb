import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { connect, createServer, type ConnectionOptions } from "node:tls";
import { once } from "node:events";
import { afterAll, afterEach, beforeAll, expect, test, vi } from "vitest";
import {
	connectionOptions,
	requireApprovedTest,
} from "../../database/connection.mjs";
import { settings } from "../../apps/web/lib/security";

const directory = mkdtempSync(join(tmpdir(), "kbean-tls-"));
const hostname = "fixture.db.ondigitalocean.com";
let cert: string, key: string;
beforeAll(() => {
	// Ephemeral synthetic material, never committed or used against a remote host.
	execFileSync(
		"openssl",
		[
			"req",
			"-x509",
			"-newkey",
			"rsa:2048",
			"-nodes",
			"-days",
			"1",
			"-subj",
			`/CN=${hostname}`,
			"-addext",
			`subjectAltName=DNS:${hostname}`,
			"-keyout",
			join(directory, "key.pem"),
			"-out",
			join(directory, "cert.pem"),
		],
		{ stdio: "ignore" },
	);
	cert = readFileSync(join(directory, "cert.pem"), "utf8");
	key = readFileSync(join(directory, "key.pem"), "utf8");
});
afterAll(() => rmSync(directory, { recursive: true, force: true }));
afterEach(() => vi.unstubAllEnvs());

const managed = () => ({
	KBEAN_DB_MODE: "managed",
	KBEAN_MANAGED_DB_APPROVED: "yes",
	KBEAN_DB_TIER: "staging",
	KBEAN_DB_HOST: hostname,
	KBEAN_DB_NAME: "kbean_staging",
	KBEAN_DB_USER: "kbean_staging_web",
	KBEAN_DB_PASSWORD: "synthetic",
	KBEAN_DB_CA: cert,
});
test("managed settings fail closed without approval, trust, matching identity or isolation", () => {
	expect(connectionOptions(managed())).toMatchObject({
		user: "kbean_staging_web",
		ssl: { ca: cert, rejectUnauthorized: true, servername: hostname },
	});
	for (const override of [
		{ KBEAN_MANAGED_DB_APPROVED: "" },
		{ KBEAN_DB_CA: "" },
		{ KBEAN_DB_CA: "not a certificate" },
		{ KBEAN_DB_HOST: "127.0.0.1" },
		{ KBEAN_DB_HOST: `${hostname}.evil.invalid` },
		{ KBEAN_DB_MODE: "unknown" },
		{ KBEAN_DB_USER: "doadmin" },
		{ KBEAN_DB_NAME: "kbean_production" },
		{ KBEAN_DB_TIER: "test" },
		{ KBEAN_LOCAL_FIXTURES: "1" },
		{ NODE_TLS_REJECT_UNAUTHORIZED: "0" },
	])
		expect(() => connectionOptions({ ...managed(), ...override })).toThrow();
});
test("real local TLS handshakes accept the configured CA and reject wrong hostnames and untrusted certificates", async () => {
	const server = createServer({ cert, key }, (socket) => socket.end());
	server.on("tlsClientError", () => {});
	server.listen(0, "127.0.0.1");
	await once(server, "listening");
	const address = server.address();
	if (!address || typeof address === "string")
		throw new Error("No TLS fixture port");
	const ssl = connectionOptions(managed()).ssl as ConnectionOptions;
	const handshake = (options: ConnectionOptions) =>
		new Promise<void>((resolve, reject) => {
			const socket = connect({
				...options,
				host: "127.0.0.1",
				port: address.port,
			});
			socket.once("secureConnect", () => {
				socket.destroy();
				resolve();
			});
			socket.once("error", (error) => {
				socket.destroy();
				reject(error);
			});
		});
	try {
		await expect(handshake(ssl)).resolves.toBeUndefined();
		await expect(
			handshake({ ...ssl, servername: "wrong.db.ondigitalocean.com" }),
		).rejects.toMatchObject({ code: "ERR_TLS_CERT_ALTNAME_INVALID" });
		await expect(handshake({ ...ssl, ca: undefined })).rejects.toMatchObject({
			code: "DEPTH_ZERO_SELF_SIGNED_CERT",
		});
	} finally {
		await new Promise<void>((resolve) => server.close(() => resolve()));
	}
});
test("remote test resets, local bootstrap and fixture identity cannot target managed databases", () => {
	expect(() =>
		requireApprovedTest({
			...managed(),
			KBEAN_DB_TIER: "test",
			KBEAN_DB_NAME: "kbean_test",
			KBEAN_TEST_APPROVED: "yes",
		}),
	).toThrow();
	expect(() =>
		requireApprovedTest({
			KBEAN_DB_TIER: "test",
			KBEAN_DB_NAME: "kbean_test",
			KBEAN_TEST_APPROVED: "yes",
			KBEAN_DB_HOST: hostname,
		}),
	).toThrow();
	const result = spawnSync(process.execPath, ["database/bootstrap-local.mjs"], {
		env: { NODE_ENV: "test", KBEAN_DB_MODE: "managed" },
		encoding: "utf8",
	});
	expect(result.status).toBe(1);
	expect(result.stderr).toContain(
		"Local bootstrap cannot operate on a managed database",
	);
	for (const [k, v] of Object.entries({
		...managed(),
		APP_ORIGIN: "http://127.0.0.1:3000",
		OIDC_ISSUER: "http://127.0.0.1:3001",
		KBEAN_LOCAL_FIXTURES: "1",
	}))
		vi.stubEnv(k, v);
	expect(() => settings()).toThrow(
		"Fixture identity requires an isolated local",
	);
});
