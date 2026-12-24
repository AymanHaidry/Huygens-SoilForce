-- Keep Realtime payloads small: publish metadata, not the full JSONB world state.
create table if not exists public.world_presence (
 world_id uuid primary key references public.worlds(id) on delete cascade,
 world_time double precision not null default 0,
 tick_count bigint not null default 0,
 engine_version text not null default '0.1.0',
 updated_at timestamptz not null default now()
);
alter table public.world_presence enable row level security;
revoke all on table public.world_presence from anon,authenticated;
grant select on table public.world_presence to authenticated;
drop policy if exists "Owners read world presence" on public.world_presence;
create policy "Owners read world presence" on public.world_presence
 for select to authenticated using (exists(select 1 from public.worlds w where w.id=world_id and w.owner_id=auth.uid()));

do $$
begin
 if exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='worlds') then
  alter publication supabase_realtime drop table public.worlds;
 end if;
 if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='world_presence') then
  alter publication supabase_realtime add table public.world_presence;
 end if;
end $$;
