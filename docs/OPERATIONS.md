# Nanofossil operations

## Local checks

Requirements: Node.js 20 or newer.

```sh
npm install
npm test
node --check worker/index.mjs
node --check web/app.mjs
node --check web/cloud.mjs
```

## Supabase setup

1. Use the intended Supabase project; do not paste a service-role key into the browser.
2. Apply every SQL file in `supabase/migrations/` in filename order.
3. Copy `web/config.example.js` to `web/config.js`; set the project URL and **publishable** key only.
4. Verify Auth sign-up/sign-in, one-world uniqueness, owner RLS, public companion RPC and immutable Vial RPC.
5. Run `supabase/tests/nanofossil_security.test.sql` using the Supabase CLI test database after the migrations are applied.

The browser receives only the publishable key. The service-role key belongs only in the Render worker environment.

## Render worker

The repository includes `render.yaml` for a Background Worker. Create the service from the blueprint and set:

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `TICK_SECONDS` (default 5)
- `POLL_MS` (default 1000)

The blueprint uses Render's paid `starter` worker plan. Do not create the service until the ongoing cost is approved. The worker's local disk is not authoritative; world state is stored in Supabase.

## World lifecycle

- The first worker claim creates the world only when its state is empty.
- The seed is derived from the world UUID, so worker restarts do not reroll the world.
- Each worker tick is protected by a short database lease.
- A failed worker leaves the lease to expire or releases it; another worker can continue.
- World state and controls are stored separately. Authenticated users can update controls, not the authoritative state.

## Vials

A Vial is created by `create_vial_from_world`, which locks one world row, captures the state and metadata, and computes a SHA-256 checksum server-side. Vials cannot be updated or deleted through the database API. The gallery can export a portable JSON archive.

“Forever” is a product goal, not a storage guarantee: keep independent exports/backups and periodically verify restore compatibility. Renderer asset preservation and automated checksum verification are still on the roadmap.

## Companion links

The owner generates a random 256-bit token in the browser. Only the SHA-256 hash is stored. The public RPC returns a read-only projection; the owner can revoke the link. Anyone who has the link can view the world, so share it deliberately.
