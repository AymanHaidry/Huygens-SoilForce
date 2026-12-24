# Nanofossil — Build plan

> Living-world simulation in a glass bottle. Product decisions are locked in this document; progress is updated in the same commit as each implementation milestone.

## Product contract

- [x] Preserve the refined Nanofossil starting experience from the previous build.
- [x] One randomly generated world per authenticated account; generation happens once.
- [x] The world continues simulating while the owner is offline.
- [x] Public companion view is read-only and shares the live world.
- [x] Vials are immutable, exact world-state snapshots designed for long-term preservation.
- [x] Habitats transition gradually from changing conditions; users control weather and conditions, not a biome picker.
- [x] Designed base species with procedural genetic variation.
- [x] Needs, feeding, reproduction, genetic inheritance and natural selection.
- [x] Overgrazing and food-web effects can cause population collapse.
- [x] Detailed but optimised for ordinary laptops; adjustable time, pause, history and replay.
- [x] Render is the intended always-on worker host; Supabase is the data/auth/realtime layer.

## Architecture

- **Web client:** lightweight browser renderer and controls; simulation rendering stays client-side.
- **Simulation core:** deterministic, versioned TypeScript domain engine with seeded randomness; independent of the renderer.
- **Worker/API:** Render background worker owns authoritative world ticks, persistence and scheduled checkpoints.
- **Data:** Supabase Auth, Postgres with RLS, Realtime for client updates, Storage for Vial bundles/assets.
- **Vials:** immutable snapshot manifest + canonical state payload + engine/schema/asset versions + checksums; exportable and independently retained.
- **Companion:** public, revocable, unguessable share token; read-only data projection only.
- **Recovery:** database checkpoints and idempotent worker restart; never depend on a worker's local disk for authoritative state.

## Milestones

### M0 — Clean foundation
- [x] Archive previous branch head before reset.
- [x] Replace old Replit scaffold on this branch with refined static starting point.
- [x] Add this tracked build plan and project README.
- [ ] Verify initial page locally and on hosted preview.

### M1 — Simulation core
- [x] Extract simulation state, seeded RNG and fixed-step clock into an independent engine.
- [x] Add species definitions, traits, needs, energy budgets and life stages.
- [x] Add plant growth, grazing pressure, reproduction, predation and mortality.
- [x] Add genetic inheritance, mutation and selection (first pass; selection tuning remains).
- [x] Add habitat gradients and coupled temperature/moisture/water/light conditions.
- [x] Add deterministic tests and seeded-world fixtures.

### M2 — World experience
- [ ] Refine bottle scene toward the warm, humid, nostalgic Jeddah-garden atmosphere.
- [ ] Improve water, soil, vegetation, creature animation and glass lighting.
- [ ] Add Observatory: population, food-web, climate and lineage views.
- [x] Add timeline-ready world time, pause and speed controls; historical replay remains pending.

### M3 — Persistence and accounts
- [x] Add initial Supabase schema and migrations (not yet applied to a project).
- [ ] Add Auth and enforce one world per account.
- [x] Add initial owner-scoped RLS, column-scoped world controls and immutable Vial creation RPC (security review still required).
- [ ] Add checkpoint, restore and offline catch-up semantics (next).
- [ ] Add Realtime subscriptions without per-frame network writes.

### M4 — Always-on service
- [x] Add Render worker with atomic lease claim, idempotent writes and graceful shutdown (deployment pending).
- [ ] Add health/metrics and recovery after worker restart.
- [x] Add Render blueprint and environment template (deployment pending).
- [ ] Never commit secrets; provide a safe example env file.

### M5 — Companion and Vials
- [x] Add public read-only companion links, hashed bearer tokens and owner revocation.
- [x] Add atomic Vial creation with canonical state, engine/schema versions and server-computed SHA-256 checksum.
- [x] Add immutable Vial gallery and versioned JSON archive export (compare/side-by-side inspect pending).
- [ ] Add backup/restore verification and long-term format documentation (archive export is in place; verification tooling pending).

### M6 — Release quality
- [ ] Browser and mobile performance pass.
- [ ] Accessibility and reduced-motion pass.
- [ ] Unit, integration, security and recovery tests.
- [ ] Deployment smoke test and operational runbook.

## Commit log

| Commit | Scope | Status |
|---|---|---|
| M0.1 | Archive old branch; reset working tree to refined HTML; add README and this plan | Complete |\n| M1.1 | Add deterministic ecology engine and seeded unit tests | Complete |\n| M1.2 | Add Supabase schema, worker lease loop, Render blueprint and CI tests | Complete in repo; infrastructure not yet provisioned |\n| M1.3 | Restrict owner writes, separate controls, and seal Vials with an atomic checksum RPC | Complete in repo; migration pending application |
