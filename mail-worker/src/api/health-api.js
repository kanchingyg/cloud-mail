import app from '../hono/hono';
import result from '../model/result';
import { buildHealthPayload, summarizeAccountCounts } from '../utils/health';

app.get('/health', async (c) => {
	let accountCount = null;
	try {
		const db = c.env.db;
		if (db) {
			const { results } = await db.prepare('SELECT is_del AS isDel FROM account').all();
			accountCount = summarizeAccountCounts(results ?? []);
		}
	} catch (err) {
		console.warn('health account count unavailable', err?.message ?? err);
	}

	return c.json(result.ok(buildHealthPayload({ accountCount })));
});
