# Nanofossil — Build plan

> A living miniature ecosystem in a glass bottle. This is the source of truth for product decisions, implementation status and commit-by-commit progress.

## Product contract

- [x] One randomly generated world per authenticated account; the database enforces one world per owner.
- [x] Server-owned world state; the browser is a renderer and control surface.
- [x] World worker advances the world while the owner is offline, once deployed and configured.
- [x] Weather and conditions drive gradual habitat transitions; there is no biome picker.
- [x] Designed base species with procedural trait variation, needs, feeding, reproduction, mutation and selection.
- [x] Overgrazing, predation and resource pressure can cause food-web decline.
- [x] Public companion links are read-only, token-hashed and revocable.
- [x] Vials are immutable, checksummed snapshots with portable JSON export; owner/world references can be cleared on account/world deletion without deleting the archive.
- [x] Pause and speed controls are represented in server-owned world controls.
- [ ] Long-term Vial asset preservation and verified restore/replay still need implementation.

## Architecture

- **Web:** static HTML/CSS/ES modules; Canvas renderer; Supabase Auth, Realtime and public companion/Vial views.
- **Engine:** versioned deterministic JavaScript domain engine, independent of the renderer.
- **Worker:** Render Background Worker claims due worlds with an atomic database lease and advances them.
- **Database:** Supabase Postgres; unique owner-to-world constraint; RLS and least-privilege grants.
- **Vials:** immutable JSONB snapshot, engine/schema/renderer versions, server-generated SHA-256, gallery and JSON export.
- **Companion:** unguessable 256-bit bearer token; only its SHA-256 hash is stored; public RPC returns a read-only world projection.
- **Recovery:** worker lease expiry allows a later worker to reclaim a stuck world. Durable checkpoints and restore drills remain pending.

## Milestones

### M0 — Clean foundation
- [x] Archive previous branch head before reset.
- [x] Replace old Replit scaffold on this branch with the refined starting HTML.
- [x] Add README and tracked build plan.
- [ ] Verify full browser experience on desktop and mobile.
- [ ] Hosted preview / deployment smoke test.

### M1 — Simulation core
- [x] Seeded one-time world generation.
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
- [ ] Richer creature animation and deeper habitat/food-web visualization.
- [ ] Full state replay and timeline scrubbing.

### M3 — Persistence and accounts
- [x] Supabase schema for worlds, companion links, Vials and events.
- [x] Browser sign-up/sign-in flow and unique world creation.
- [x] Owner-scoped RLS and column-scoped world controls.
- [x] Realtime subscription for compact owner-world presence metadata; full world JSON is fetched separately and throttled.
- [x] Atomic Vial creation from a transactionally consistent world row.
- [x] Add migration to publish owner-world updates to Supabase Realtime.\n- [ ] Apply migrations to the intended Supabase project and run SQL security tests.
- [ ] Add durable checkpoint cadence and restore verification.

### M4 — Always-on service
- [x] Render worker with atomic lease claim, deterministic tick and graceful shutdown.
- [x] Worker idempotency for event writes and lease recovery after crashes.
- [x] Render blueprint and environment-variable template.
- [ ] Provision/restore the Supabase project and deploy the Render worker.
- [ ] Add operational health checks, metrics and alerting.

### M5 — Companion and Vials
- [x] Public read-only companion links with hashed tokens and owner revocation.
- [x] Public frozen-Vial viewer.
- [x] Immutable Vial gallery and portable JSON archive export.
- [x] Server-generated snapshot checksum and engine/schema/renderer version metadata.
- [x] Add server-side checksum verification before opening a public Vial.\n- [x] Keep large snapshot payloads out of the Vial gallery list; fetch only when exporting.\n- [ ] Add restore/replay from exported Vials.
- [ ] Store and version renderer assets for long-term visual fidelity.
- [ ] Add Vial comparison and a richer museum-style archive.

### M6 — Release quality
- [x] Engine unit tests in GitHub Actions.
- [x] JavaScript syntax checks for worker and browser modules in GitHub Actions.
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
| `NEXT` M2.7 | Clean build plan, operations guide and event idempotency index correction | In progress |
