# Nanofossil

A living miniature ecosystem in a glass bottle. Nanofossil is being rebuilt from the refined browser prototype into a persistent, evolving world with an always-on simulation service, a public read-only companion view, and immutable Vial snapshots.

## Current state

The root `index.html` is the refined starting experience. The rebuild plan and milestone checklist live in [BUILD_PLAN.md](./BUILD_PLAN.md). The old branch state was preserved in `nanofossil-archive-2026-12-24`.

## Product principles

- The owner gets one randomly generated world, generated once.
- The world continues while the owner is offline.
- Conditions change gradually; there is no direct biome selector.
- Species have needs, reproduce, inherit traits and evolve through selection.
- Population pressure and overgrazing have real food-web consequences.
- A public companion is read-only.
- A Vial is an immutable, versioned, verifiable snapshot—not a screenshot.

## Planned stack

- Browser renderer + TypeScript simulation domain engine
- Render background worker for continuous simulation
- Supabase Auth, Postgres, Realtime and Storage
- Versioned, checksummed Vial archive format

See [BUILD_PLAN.md](./BUILD_PLAN.md) for the implementation sequence and live checklist.
