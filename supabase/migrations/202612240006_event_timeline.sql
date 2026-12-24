-- Durable, idempotent world event sequencing for the worker.
alter table public.worlds add column if not exists event_sequence bigint not null default 0;
alter table public.world_events add column if not exists event_key text;
create unique index if not exists world_events_world_event_key_idx
 on public.world_events(world_id,event_key) where event_key is not null;
