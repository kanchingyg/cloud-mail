import { describe, expect, test } from "bun:test";
import { buildHealthPayload, summarizeAccountCounts } from "./health";

describe("summarizeAccountCounts", () => {
	test("counts total and active accounts", () => {
		expect(
			summarizeAccountCounts([
				{ isDel: 0 },
				{ isDel: 1 },
				{ isDel: 0 },
			]),
		).toEqual({ total: 3, active: 2 });
	});

	test("handles an empty list", () => {
		expect(summarizeAccountCounts([])).toEqual({ total: 0, active: 0 });
	});
});

describe("buildHealthPayload", () => {
	test("is ok when account counts are present", () => {
		const payload = buildHealthPayload({
			accountCount: { total: 2, active: 1 },
			now: "2026-01-01T00:00:00.000Z",
		});
		expect(payload).toEqual({
			status: "ok",
			service: "mail-worker",
			accountCount: { total: 2, active: 1 },
			checkedAt: "2026-01-01T00:00:00.000Z",
		});
	});

	test("degrades when account counts are missing", () => {
		const payload = buildHealthPayload({ now: "2026-01-01T00:00:00.000Z" });
		expect(payload.status).toBe("degraded");
		expect(payload.accountCount).toBeNull();
	});
});
