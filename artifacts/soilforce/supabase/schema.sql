-- Huygens SoilForce — Supabase schema
-- Run this in the Supabase SQL Editor (Project > SQL Editor > New query).

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Schools
-- ---------------------------------------------------------------------------
create table if not exists public.schools (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  city text,
  state text,
  verified boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Profiles (extends auth.users)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  role text not null default 'individual' check (role in ('individual', 'student', 'teacher', 'admin')),
  school_id uuid references public.schools (id) on delete set null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Stations
-- ---------------------------------------------------------------------------
create table if not exists public.stations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  school_id uuid references public.schools (id) on delete set null,
  name text not null,
  station_type text not null default 'diy' check (station_type in ('diy', 'kit')),
  latitude double precision,
  longitude double precision,
  status text not null default 'active' check (status in ('active', 'offline', 'maintenance')),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Readings
-- ---------------------------------------------------------------------------
create table if not exists public.readings (
  id uuid primary key default gen_random_uuid(),
  station_id uuid not null references public.stations (id) on delete cascade,
  recorded_at timestamptz not null default now(),
  soil_moisture numeric,
  temperature numeric,
  humidity numeric,
  pressure numeric,
  rainfall numeric,
  light numeric,
  battery_voltage numeric,
  created_at timestamptz not null default now()
);

create index if not exists readings_station_id_recorded_at_idx
  on public.readings (station_id, recorded_at desc);

-- ---------------------------------------------------------------------------
-- Auto-create a profile row whenever a new auth user signs up
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.schools enable row level security;
alter table public.profiles enable row level security;
alter table public.stations enable row level security;
alter table public.readings enable row level security;

-- Schools: readable by anyone signed in; nobody writes from the client.
create policy "schools_select_authenticated" on public.schools
  for select using (auth.role() = 'authenticated');

-- Profiles: users can read all profiles (for leaderboards) but only edit their own.
create policy "profiles_select_authenticated" on public.profiles
  for select using (auth.role() = 'authenticated');

create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

-- Stations: anyone signed in can view all stations (public dashboards);
-- only the owner can create/update/delete their own stations.
create policy "stations_select_authenticated" on public.stations
  for select using (auth.role() = 'authenticated');

create policy "stations_insert_own" on public.stations
  for insert with check (auth.uid() = owner_id);

create policy "stations_update_own" on public.stations
  for update using (auth.uid() = owner_id);

create policy "stations_delete_own" on public.stations
  for delete using (auth.uid() = owner_id);

-- Readings: readable by anyone signed in; only the owning station's owner can insert.
create policy "readings_select_authenticated" on public.readings
  for select using (auth.role() = 'authenticated');

create policy "readings_insert_own_station" on public.readings
  for insert with check (
    exists (
      select 1 from public.stations
      where stations.id = station_id and stations.owner_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- Seed data (optional — safe to run once)
-- ---------------------------------------------------------------------------
insert into public.schools (name, city, state, verified)
values
  ('Lincoln STEM Academy', 'Portland', 'OR', true),
  ('Riverbend Middle School', 'Boulder', 'CO', true)
on conflict do nothing;
