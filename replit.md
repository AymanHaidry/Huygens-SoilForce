# Huygens SoilForce

A citizen-science platform where schools and individuals deploy environmental sensor stations (soil moisture, temperature, humidity, pressure, rainfall, light) that continuously contribute to a shared, long-term research dataset.

## Run & Operate

- `pnpm --filter @workspace/soilforce run dev` — run the SoilForce web app
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- Required env (SoilForce app): `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite (`artifacts/soilforce`)
- Database & Auth: Supabase (Postgres + Supabase Auth), accessed directly from the frontend via `@supabase/supabase-js` — not through the workspace's Express API/Drizzle stack
- Maps: Leaflet / OpenStreetMap; Charts: Recharts

## Where things live

- `artifacts/soilforce/src/lib/supabaseClient.ts` — Supabase client, reads `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`
- `artifacts/soilforce/supabase/schema.sql` — source-of-truth SQL schema (tables, RLS policies, triggers, `ingest_reading` RPC) — run manually in the Supabase SQL Editor
- `artifacts/soilforce/vercel.json` — Vercel deployment config for this pnpm-workspace subproject
- `artifacts/soilforce/tools/serial_bridge.py` — real, standalone Python backend that runs on a user's PC, reads JSON lines from a device's USB Serial Monitor, and POSTs each reading to the Supabase `ingest_reading` RPC. For microcontrollers with no WiFi of their own (e.g. plain Arduino Uno). See `artifacts/soilforce/tools/README.md`.

## Architecture decisions

- This artifact intentionally bypasses the monorepo's default Express + Drizzle + Replit-Postgres stack: the user required a GitHub → Vercel deployable app backed by Supabase for both database and auth.
- Because of that, there is no OpenAPI spec / codegen for this artifact — the frontend talks to Supabase directly with `@supabase/supabase-js`.
- Schema changes must be applied by hand in the Supabase SQL Editor by re-running (or diffing) `artifacts/soilforce/supabase/schema.sql` — there is no Drizzle migration path for this database.

## Product

- Public landing page introducing Huygens SoilForce and the Huygens Labs mission
- Email/password auth (Supabase Auth)
- Dashboard of a user's own stations and recent readings, plus network-wide totals
- Station registration and per-station reading history/charts
- Public network overview of all stations across the platform

## Deploying to Vercel via GitHub

1. Push this repository to GitHub.
2. In Vercel, "Import Project" from that GitHub repo.
3. Set the project's **Root Directory** to `artifacts/soilforce`.
4. Vercel will detect the pnpm workspace automatically; `vercel.json` in that folder sets the install/build commands and output directory.
5. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as Vercel Environment Variables (Project Settings > Environment Variables).
6. Run `artifacts/soilforce/supabase/schema.sql` once in your Supabase project's SQL Editor before first use.

## User preferences

- Deploy target is Vercel (via GitHub import), not Replit's own deployment.
- Database and auth must be Supabase, not Replit's built-in Postgres.

## Gotchas

- `artifacts/soilforce/vite.config.ts` requires `PORT` and `BASE_PATH` env vars even at build time; `vercel.json` sets both for the Vercel build.
- Supabase RLS policies gate all table access — every table requires the user to be authenticated (`auth.role() = 'authenticated'`) to read, and owner-only for writes on `stations`/`readings`.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
