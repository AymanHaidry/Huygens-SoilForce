-- Nanofossil persistence foundation. Apply with Supabase migrations.
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.worlds (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users(id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  engine_version text not null default '0.1.0',
  world_time double precision not null default 0,
  tick_count bigint not null default 0,
  state_checksum text,
  last_tick_at timestamptz,
  next_tick_at timestamptz not null default now(),
  lease_token uuid,
  lease_owner text,
  lease_expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists worlds_due_idx on public.worlds(next_tick_at,lease_expires_at);

create table if not exists public.companion_links (
  id uuid primary key default gen_random_uuid(),
  world_id uuid not null unique references public.worlds(id) on delete cascade,
  token_hash text not null unique,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  revoked_at timestamptz
);

create table if not exists public.vials (
  id uuid primary key default gen_random_uuid(),
  world_id uuid not null references public.worlds(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 80),
  description text not null default '',
  schema_version integer not null default 1,
  engine_version text not null,
  asset_manifest jsonb not null default '{}'::jsonb,
  snapshot jsonb not null,
  checksum_sha256 text not null,
  is_public boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists vials_owner_created_idx on public.vials(owner_id,created_at desc);

create table if not exists public.world_events (
  id bigint generated always as identity primary key,
  world_id uuid not null references public.worlds(id) on delete cascade,
  event_time double precision not null,
  event_type text not null,
  message text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists world_events_timeline_idx on public.world_events(world_id,event_time desc);

alter table public.worlds enable row level security;
alter table public.companion_links enable row level security;
alter table public.vials enable row level security;
alter table public.world_events enable row level security;

create policy "Owners can read their world" on public.worlds
 for select to authenticated using (auth.uid()=owner_id);
create policy "Owners can create their one world" on public.worlds
 for insert to authenticated with check (auth.uid()=owner_id);
create policy "Owners can update their world controls" on public.worlds
 for update to authenticated using (auth.uid()=owner_id) with check (auth.uid()=owner_id);

create policy "Owners manage companion links" on public.companion_links
 for all to authenticated using (exists(select 1 from public.worlds w where w.id=world_id and w.owner_id=auth.uid()))
 with check (exists(select 1 from public.worlds w where w.id=world_id and w.owner_id=auth.uid()));

create policy "Owners read their Vials and public Vials are viewable" on public.vials
 for select to anon,authenticated using (is_public or auth.uid()=owner_id);
create policy "Owners create Vials" on public.vials
 for insert to authenticated with check (auth.uid()=owner_id and exists(select 1 from public.worlds w where w.id=world_id and w.owner_id=auth.uid()));
create policy "Owners read their event timeline" on public.world_events
 for select to authenticated using (exists(select 1 from public.worlds w where w.id=world_id and w.owner_id=auth.uid()));

-- A Vial is an archive artifact: no update or delete path exists, even for its owner.
create or replace function public.reject_vial_mutation()
returns trigger language plpgsql as $$
begin
 raise exception 'Vials are immutable archive records';
end; $$;
drop trigger if exists vials_immutable on public.vials;
create trigger vials_immutable before update or delete on public.vials
 for each row execute function public.reject_vial_mutation();

-- Worker-only atomic lease. SKIP LOCKED prevents two workers claiming the same world.
create or replace function public.claim_world_tick(p_worker_id text)
returns setof public.worlds
language plpgsql
security definer
set search_path=public
as $$
declare claimed_id uuid;
begin
 select id into claimed_id from public.worlds
 where next_tick_at<=now() and (lease_expires_at is null or lease_expires_at<now())
 order by next_tick_at
 for update skip locked limit 1;
 if claimed_id is null then return; end if;
 update public.worlds set lease_token=gen_random_uuid(),lease_owner=p_worker_id,
   lease_expires_at=now()+interval '45 seconds'
 where id=claimed_id;
 return query select * from public.worlds where id=claimed_id;
end; $$;
revoke all on function public.claim_world_tick(text) from public,anon,authenticated;
grant execute on function public.claim_world_tick(text) to service_role;

-- Public companion access uses an unguessable bearer token; only its SHA-256 hash is stored.
create or replace function public.read_companion_world(p_token text)
returns jsonb language plpgsql security definer set search_path=public,extensions as $$
declare result jsonb;
begin
 if p_token is null or length(p_token)<32 or length(p_token)>256 then return null; end if;
 select jsonb_build_object(
   'world_id',w.id,'state',w.state,'engine_version',w.engine_version,
   'world_time',w.world_time,'tick_count',w.tick_count,'updated_at',w.updated_at
 ) into result
 from public.companion_links c join public.worlds w on w.id=c.world_id
 where c.active=true and c.token_hash=encode(extensions.digest(convert_to(p_token,'UTF8'),'sha256'),'hex')
 limit 1;
 return result;
end; $$;
revoke all on function public.read_companion_world(text) from public;
grant execute on function public.read_companion_world(text) to anon,authenticated;

-- The client may create a companion token, but only its hash is persisted.
create or replace function public.create_companion_link(p_world_id uuid,p_token_hash text)
returns uuid language plpgsql security definer set search_path=public as $$
declare link_id uuid;
begin
 if auth.uid() is null or not exists(select 1 from public.worlds where id=p_world_id and owner_id=auth.uid()) then
   raise exception 'Not allowed';
 end if;
 if p_token_hash !~ '^[a-f0-9]{64}$' then raise exception 'Invalid token hash'; end if;
 insert into public.companion_links(world_id,token_hash,active)
 values(p_world_id,p_token_hash,true)
 on conflict(world_id) do update set token_hash=excluded.token_hash,active=true,revoked_at=null
 returning id into link_id;
 return link_id;
end; $$;
revoke all on function public.create_companion_link(uuid,text) from public,anon;
grant execute on function public.create_companion_link(uuid,text) to authenticated;
