import { isAbsolute } from "node:path";
import { X509Certificate } from "node:crypto";
import { createSecureContext } from "node:tls";
export const postgresMajor = 18;
function localHost(host) {
	return (
		(isAbsolute(host) || host === "127.0.0.1" || host === "::1") &&
		!host.includes(",")
	);
}
export function connectionOptions(env, purpose = "web") {
	const tier = env.KBEAN_DB_TIER,
		host = env.KBEAN_DB_HOST ?? "",
		mode = env.KBEAN_DB_MODE ?? "local";
	if (
		!["local", "managed"].includes(mode) ||
		!(
			mode === "local"
				? ["development", "test"]
				: ["development", "staging", "production"]
		).includes(tier) ||
		!["web", "migrator", "collector"].includes(purpose)
	)
		throw new Error("Invalid database mode, tier or identity.");
	let ssl = false;
	if (mode === "local") {
		if (!localHost(host))
			throw new Error("Local mode requires a socket or literal loopback.");
	} else {
		if (
			env.KBEAN_MANAGED_DB_APPROVED !== "yes" ||
			!/^([a-z0-9]+-)*[a-z0-9]+\.db\.ondigitalocean\.com$/.test(host) ||
			!env.KBEAN_DB_CA ||
			env.NODE_TLS_REJECT_UNAUTHORIZED === "0" ||
			env.KBEAN_LOCAL_FIXTURES === "1"
		)
			throw new Error(
				"Managed PostgreSQL requires approval, a DigitalOcean host, verified TLS and real identity configuration.",
			);
		ssl = { ca: env.KBEAN_DB_CA, rejectUnauthorized: true, servername: host };
		new X509Certificate(env.KBEAN_DB_CA);
		createSecureContext(ssl);
	}
	const database = env.KBEAN_DB_NAME,
		user =
			env[
				purpose === "web"
					? "KBEAN_DB_USER"
					: purpose === "collector"
						? "KBEAN_COLLECTOR_USER"
						: "KBEAN_MIGRATION_USER"
			],
		password =
			env[
				purpose === "web"
					? "KBEAN_DB_PASSWORD"
					: purpose === "collector"
						? "KBEAN_COLLECTOR_PASSWORD"
						: "KBEAN_MIGRATION_PASSWORD"
			];
	const port = Number(env.KBEAN_DB_PORT ?? 5432);
	if (
		database !== `kbean_${tier}` ||
		user !== `kbean_${tier}_${purpose}` ||
		!password ||
		!Number.isInteger(port) ||
		port < 1 ||
		port > 65535
	)
		throw new Error("Incomplete or inconsistent database settings.");
	return {
		host,
		port,
		database,
		user,
		password,
		ssl,
		options: "-c search_path=public -c timezone=UTC",
		connectionTimeoutMillis: 4000,
		statement_timeout: 5000,
		idle_in_transaction_session_timeout: 10000,
		application_name: `kbean-${tier}-${purpose}`,
	};
}
export function requireApprovedTest(env) {
	if (
		(env.KBEAN_DB_MODE ?? "local") !== "local" ||
		!localHost(env.KBEAN_DB_HOST ?? "") ||
		env.KBEAN_DB_TIER !== "test" ||
		env.KBEAN_TEST_APPROVED !== "yes" ||
		env.KBEAN_DB_NAME !== "kbean_test"
	)
		throw new Error("Tests require the isolated local kbean_test database.");
}
export async function checkVersion(client) {
	const { rows } = await client.query("SHOW server_version_num");
	if (Math.floor(Number(rows[0].server_version_num) / 10000) !== postgresMajor)
		throw new Error("All database environments must run PostgreSQL major 18.");
}
