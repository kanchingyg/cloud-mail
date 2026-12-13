export type HealthStatus = "ok" | "degraded";

export type AccountCountSummary = {
	total: number;
	active: number;
};

export type HealthPayload = {
	status: HealthStatus;
	service: "mail-worker";
	accountCount: AccountCountSummary | null;
	checkedAt: string;
};

export type AccountRow = {
	isDel: number;
};

/**
 * Summarize account rows into total vs active (not soft-deleted) counts.
 */
export function summarizeAccountCounts(rows: readonly AccountRow[]): AccountCountSummary {
	let active = 0;
	for (const row of rows) {
		if (row.isDel === 0) active += 1;
	}
	return { total: rows.length, active };
}

/**
 * Build a tiny mail-worker health payload. Missing account counts degrade status.
 */
export function buildHealthPayload(input: {
	accountCount?: AccountCountSummary | null;
	now?: string;
}): HealthPayload {
	const accountCount = input.accountCount ?? null;
	const status: HealthStatus = accountCount === null ? "degraded" : "ok";
	return {
		status,
		service: "mail-worker",
		accountCount,
		checkedAt: input.now ?? new Date().toISOString(),
	};
}
