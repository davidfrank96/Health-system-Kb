"use client";

/** Keep session-expiry recovery consistent across dashboard reads and writes. */
export async function fetchPrivate(path: string, init?: RequestInit) {
	const response = await fetch(path, { ...init, cache: "no-store" });
	if (response.status === 401) {
		window.location.replace("/login");
		throw new Error("Session expired. Sign in again.");
	}
	return response;
}
