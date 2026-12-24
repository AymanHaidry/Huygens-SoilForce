-- Make the idempotency key a regular unique index. PostgreSQL permits multiple NULLs.
drop index if exists public.world_events_world_event_key_idx;
create unique index world_events_world_event_key_idx
 on public.world_events(world_id,event_key);
