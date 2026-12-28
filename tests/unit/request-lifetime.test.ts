import { afterEach, expect, test, vi } from "vitest";
import { boundedBytes } from "../../apps/web/lib/security";

afterEach(() => vi.useRealTimers());

test("body deadline bounds the entire upload, cancels the stream and releases its lock", async () => {
	vi.useFakeTimers();
	const cancel = vi.fn();
	let controller!: ReadableStreamDefaultController<Uint8Array>;
	const body = new ReadableStream<Uint8Array>({
		start(c) {
			controller = c;
		},
		cancel,
	});
	const req = new Request("https://app.example.invalid", {
		method: "POST",
		body,
		duplex: "half",
	} as RequestInit);
	let failure: unknown;
	const result = boundedBytes(req).catch((error: unknown) => {
		failure = error;
	});
	for (let i = 0; i < 6; i++) {
		if (!cancel.mock.calls.length) controller.enqueue(new Uint8Array([32]));
		await vi.advanceTimersByTimeAsync(1000);
	}
	expect(failure).toMatchObject({ status: 408, code: "body_timeout" });
	await result;
	expect(cancel).toHaveBeenCalledOnce();
	expect(body.locked).toBe(false);
});

test("successful bounded reads clear their timer and release the stream lock", async () => {
	vi.useFakeTimers();
	const req = new Request("https://app.example.invalid", {
		method: "POST",
		body: "{}",
	});
	expect((await boundedBytes(req)).toString()).toBe("{}");
	expect(vi.getTimerCount()).toBe(0);
	expect(req.body?.locked).toBe(false);
});
