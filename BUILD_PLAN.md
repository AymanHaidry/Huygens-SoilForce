# Nanofossil — Build plan

> Source of truth for product decisions, implementation status and commit-by-commit progress.

## Product contract

- [x] One randomly generated world per authenticated account; a unique owner constraint prevents a second world.
- [x] Server-owned world state; the browser is a renderer and control surface.
- [x] Render worker advances the world while the owner is offline, once provisioned and configured.
- [x] Weather and conditions drive gradual habitat transitions; there is no biome picker.
- [x] Designed base species with procedural variation, needs, feeding, reproduction, mutation and suitability-based selection.
- [x] Overgrazing, predation and resource pressure can cause food-web decline.
- [x] Public companion links are read-only, token-hashed and revocable.
- [x] Vials are immutable, checksummed snapshots with portable JSON export.
- [x] Pause and speed controls are represented in server-owned world controls.
- [ ] Long-term asset preservation, Vial restore/replay and independently verified backups.

## Architecture

- **Web:** static HTML/CSS/ES modules; Canvas renderer; Supabase Auth, Realtime, companion and Vial views.
- **Engine:** deterministic, versioned JavaScript ecology engine, independent of the renderer.
- **Worker:** Render Background Worker claims due worlds with atomic database leases and advances them.
- **Database:** Supabase Postgres; one world per owner; RLS and least-privilege grants.
- **Vials:** immutable JSONB snapshot, engine/schema/renderer versions, server SHA-256, gallery and JSON export.
- **Companion:** 256-bit bearer token; only its SHA-256 hash is stored; public RPC returns a read-only projection.
- **Realtime:** compact world-presence rows are published; the larger JSON world state is fetched separately and throttled.
- **Recovery:** lease expiry enables worker recovery. Durable checkpoint cadence and restore drills remain pending.

## Milestones

### M0 — Clean foundation
- [x] Archive the previous branch head.
- [x] Replace the old Replit scaffold on this branch with the refined starting HTML.
- [x] Add README, operations guide and tracked build plan.
- [ ] Browser verification on desktop and mobile.
- [ ] Hosted preview / deployment smoke test.

### M1 — Simulation core
- [x] Seeded one-time world generation with random initial populations and conditions.
- [x] Species catalogue, traits, needs, energy budgets and life stages.
- [x] Plant growth, grazing pressure, feeding, reproduction, predation and mortality.
- [x] Genetic inheritance and mutation; first-pass suitability-based selection.
- [x] Gradual habitat suitability and coupled temperature, moisture, water and light.
- [x] Deterministic tests and seeded fixtures.

### M2 — World experience
- [x] Rebuild the bottle scene around warm diffused light, soil, water, plants and fauna.
- [x] Weather sliders, local preview, pause and speed controls.
- [x] Render authoritative cloud state when Supabase is configured.
- [x] Population summary and historical population chart.
- [ ] Richer creature animation and deeper food-web/lineage views.
- [ ] Full state replay and timeline scrubbing.

### M3 — Persistence and accounts
- [x] Supabase schema for worlds, companion links, Vials, events and world presence.
- [x] Browser sign-up/sign-in flow and unique world creation.
- [x] Owner-scoped RLS and column-scoped world controls.
- [x] Compact Realtime subscription plus throttled state refresh and polling fallback.
- [x] Atomic Vial creation from a transactionally consistent world row.
- [x] Server-side Vial checksum verification.
- [x] Preserve sealed Vials when account/world references are removed.
- [x] Create the Nanofossil Supabase project in Mumbai and apply all 11 repository migrations plus one security-hardening migration; table/RLS/migration verification passed.
- [ ] Run authenticated/anonymous integration tests with real accounts.
- [ ] Add durable checkpoint cadence and restore verification.

### M4 — Always-on service
- [x] Render worker with atomic lease claim, deterministic tick and graceful shutdown.
- [x] Worker idempotency for event writes and lease recovery after crashes.
- [x] Render blueprint and environment-variable template.
- [x] Provision the intended Supabase project.
- [ ] Deploy the Render worker (requires a server-only Supabase secret key and Render service setup).
- [ ] Add operational health checks, metrics and alerting.

### M5 — Companion and Vials
- [x] Public read-only companion links with hashed tokens and owner revocation.
- [x] Public frozen-Vial viewer with server-side integrity check.
- [x] Immutable Vial gallery and portable JSON archive export.
- [x] Server-generated snapshot checksum and engine/schema/renderer version metadata.
- [ ] Add restore/replay from exported Vials.
- [ ] Store/version renderer assets for long-term visual fidelity.
- [ ] Add Vial comparison and richer museum-style archive.

### M6 — Release quality
- [x] Engine unit tests in GitHub Actions.
- [x] JavaScript syntax checks for worker and browser modules in GitHub Actions.
- [x] Page structure assertions in the automated test suite.
- [x] SQL security assertions authored (not yet run against a live database).
- [ ] Browser automation, mobile performance and accessibility pass.
- [ ] Full integration/security/recovery tests.
- [ ] Deployment smoke test and operational runbook.

## Commit log

| Commit | Scope | Status |
|---|---|---|
| `fa2af3b` M0.1 | Archive old branch; reset working tree to refined HTML; add README and plan | Complete |
| `c152814` M1.1 | Deterministic ecology engine and seeded unit tests | Complete |
| `8060536` M1.2 | Supabase schema, Render worker, blueprint and CI | Complete in repo |
| `e67510a` M1.3 | Owner write boundaries and atomic immutable Vial RPC | Complete in repo |
| `eeb29dc` M2.1 | Account, companion and Vial archive interface | Complete in repo |
| `0466971` M2.2 | Engine-backed bottle renderer and cloud state bridge | Complete in repo |
| `48cc76e` M2.3 | Server pause/speed, control sync and companion refresh | Complete in repo |
| `381921b` M2.4 | Least-privilege grants, companion revocation and SQL assertions | Complete in repo |
| `dd356fe` M2.5 | Public Vial viewer, JSON export and renderer version manifest | Complete in repo |
| `4b39fa3` M2.6 | Sequenced ecology events and population history chart | Complete in repo |
| `531da78` M2.7 | Operations guide and event idempotency index correction | Complete in repo |
| `2b667bb` M2.8 | Page structure validation in CI and `npm test` | Complete; CI passed |
| `a791f23` M2.9 | Realtime publication and server-side Vial checksum verification | Complete in repo |
| `3f4f4e0` M3.0 | Compact world-presence events; throttle full state fetches | Complete in repo |
| `ffada90` M3.1 | Reduce Vial gallery payloads and test presence access | CI exposed async-handler syntax issue |
| `a2b5993` M3.2 | Fix async Vial export handler | Complete; CI passed |
| `74be975` M3.3 | Preserve sealed Vials when live owner/world references are removed | Complete in repo |
| `e020560` M3.4 | Randomise world genesis and add live-sync fallback polling | Complete; CI passed |
| `20928fc` M3.5 | Reconcile the build plan with the complete commit history | Complete |
| `96dae58` M3.6 | Record verified milestones and the infrastructure approval gate | Complete |
| `22727fa` M3.7 | Finalise build plan and verified commit history | Complete; CI passed |
| `a5234b9` M3.8 | Mark repository milestones complete and document deployment gate | Complete |



| `e92350a` M3.9 | Add the live Nanofossil Supabase URL and publishable key to the browser config | Complete |

**Current gate:** Supabase project is active and schema is applied. Vercel is configured for the repository root. The Render worker is not deployed yet; browser and live-auth integration tests remain pending.


## Visual recovery sprint — 24 Dec 2026

- [x] Create isolated branch `nanofossil-visual-recovery` from the current working head; preserve `nanofossil` unchanged.
- [x] Remove the population-history canvas from the 30 FPS animation path; refresh it with the slower statistics update instead.
- [x] Restore the original `fa2af3b` milk-bottle silhouette, sloped terrain profile and glass highlights while retaining the deterministic engine and cloud features.
- [ ] Profile and tune mobile rendering (especially Safari); verify no visual regressions.
- [ ] Run `npm test`, syntax checks and a real-device browser pass before considering merge/deployment.

### Sprint commits
| Commit | Scope | Status |
|---|---|---|
| `0486fbb` | Move history-chart drawing out of the animation loop | Committed; automated tests pending |
| `7618338` | Restore baseline milk-bottle silhouette, sloped terrain and glass highlights | Committed; visual/device verification pending |


## Auth header and live-stat sprint — 24 Dec 2026

- [x] Give the sign-in/sign-up view its own distinct account header and mode-specific heading, separate from the ecosystem brand header.
- [x] Keep simulation tick duration at 0.1 simulated day; display elapsed simulated days on that same scale.
- [x] Update stat cards immediately after each simulation-state change and immediately after weather controls are changed; remove the delayed 1.6-second stat refresh.
- [x] Keep the history chart out of the frame loop and redraw only when a new history observation arrives or a remote state is loaded.
- [ ] Run tests and syntax checks; browser/device verification remains a separate gate.

### Sprint commits
| Commit | Scope | Status |
|---|---|---|
| `ef5aa21` | Add a distinct account-screen header and responsive visual mark | Committed; browser verification pending |\n| `efb6487` | Switch account header label, title and copy with sign-in/sign-up mode | Committed; auth-flow verification pending |\n| `f701740` | Update stat cards on each 0.1-day simulation step; remove delayed refresh | Committed; runtime verification pending |\n| `958f323` | Refresh stats and history when returning to local preview | Committed; runtime verification pending |
