# Flaregate dogfood — `fg-lane2-cloud-mail`

Pin: `9b204ae9cd57` · Launcher: `npx -y --package=github:kanchingyg/flaregate#9b204ae9cd57 flaregate`

## Verdict: **PARTIAL**

## Suitability

**Suitable.** Cloudflare Workers email SaaS/CRM: `mail-worker` uses Wrangler, Hono, D1/KV/R2/DO (bindings mostly commented in prod toml), Vue SPA assets, Email Sending, Workers AI.

## Init

- **Blocker:** `flaregate init` requires `package.json` at the **git root**. This monorepo only had `mail-worker/` + `mail-vue/` packages → added a minimal root `package.json`.
- Init @ `9b204ae9cd57` succeeded with Bun: scripts, Biome (baselined), `vitest.config.ts`, AGENTS.md, Claude hook, deps (`typescript@7`, biome, wrangler, vitest@5, `@cloudflare/vitest-plugin`).
- Pure **JavaScript** Worker: no `tsconfig.json` → `tsc` would skip. Added minimal `tsconfig.json` + `flaregate-probe.ts` for a real type surface (not a product refactor).

## Check fail → pass

1. `mark-green` → `last-green = 20662c5`
2. Intentional break in `flaregate-probe.ts` (`add("boom", 2)`):
   ```
   flaregate-probe.ts(6,37): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.
   flaregate check ✗ … lint ✓ tsc ✗ …
   ```
3. Revert → `flaregate check ✓ … lint ✓ tsc ✓ …`

## Ship

`bun run ship` **pass** after light gate config (not product changes):

- `security: "warn"` — 5× D1 string-built `prepare()` findings (analysis-dao / email-service); would **block** at default `"error"`.
- `dryRun: false` — prod wrangler `[build]` runs `pnpm` and needs Vue `dist`; root `packageManager: bun@…` also broke nested pnpm (`Unsupported package manager specification`). Dry-run skipped intentionally.
- Biome: ignored `mail-vue/**` (vendored TinyMCE + Vue `:deep` CSS parse errors blow up `biome ci`).
- `"type": "module"` required so Vitest can load ESM-only `@cloudflare/vitest-plugin`.
- Stale `mail-worker/test/index.spec.js` (Hello World + remote auth) excluded via `flaregate.config.json` `tests` (TS-only globs).

## Friction / bugs

| Item | Severity |
| --- | --- |
| Init hard-requires root `package.json` (nested Worker package not enough) | High for multi-folder repos |
| Pure JS apps get `tsc –` until a tsconfig exists; init does not scaffold one | Medium |
| Generated `vitest.config.ts` + CJS root fails to load ESM plugin until `"type":"module"` | Medium |
| Default wrangler with `send_email` / `ai` forces remote proxy → needs `CLOUDFLARE_API_TOKEN` | Medium |
| Biome baseline still leaves `biome ci` failing on vendor/Vue assets unless ignored | Medium |
| Root `packageManager: bun@…` breaks wrangler custom `pnpm` builds | Medium |
| Sample worker vitest still targets old Hello World + `@cloudflare/vitest-pool-workers` | Low (pre-existing) |
| Security gate correctly flags dynamic D1 SQL (good signal; blocks ship by default) | Expected |

## Scripts agents should use

- `bun run check` / `bun run ship` / `bun run verify` only (never raw `tsc`).
