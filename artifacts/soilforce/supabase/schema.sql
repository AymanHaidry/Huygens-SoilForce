-- Huygens SoilForce — Supabase schema
-- Run this in the Supabase SQL Editor (Project > SQL Editor > New query).
-- Safe to re-run: uses if not exists / create or replace / drop-then-create for policies.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Institutions (schools, universities, agencies, companies, nonprofits)
-- ---------------------------------------------------------------------------
create table if not exists public.institutions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  kind text not null default 'school' check (kind in ('school', 'university', 'agency', 'company', 'nonprofit', 'other')),
  city text,
  state text,
  country text,
  website text,
  verified boolean not null default false,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Institution members — institutions add/manage their own members
-- ---------------------------------------------------------------------------
create table if not exists public.institution_members (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null default 'member' check (role in ('admin', 'member')),
  invited_email text,
  status text not null default 'active' check (status in ('active', 'pending', 'removed')),
  created_at timestamptz not null default now(),
  unique (institution_id, user_id)
);

-- ---------------------------------------------------------------------------
-- Profiles (extends auth.users)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  account_type text not null default 'individual' check (account_type in ('individual', 'student', 'educator', 'researcher', 'hobbyist', 'institution_admin')),
  institution_id uuid references public.institutions (id) on delete set null,
  bio text,
  location text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Reference: device types (microcontroller / SBC families stations run on)
-- ---------------------------------------------------------------------------
create table if not exists public.device_types (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null check (category in ('microcontroller', 'sbc', 'kit')),
  connectivity text not null default 'wifi' check (connectivity in ('wifi', 'lorawan', 'cellular', 'ethernet', 'bluetooth')),
  description text
);

-- ---------------------------------------------------------------------------
-- Reference: sensor types stations can be equipped with
-- ---------------------------------------------------------------------------
create table if not exists public.sensor_types (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  unit text not null,
  category text not null default 'environmental'
);

-- ---------------------------------------------------------------------------
-- Stations
-- ---------------------------------------------------------------------------
create table if not exists public.stations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  institution_id uuid references public.institutions (id) on delete set null,
  device_type_id uuid references public.device_types (id) on delete set null,
  name text not null,
  station_type text not null default 'diy' check (station_type in ('diy', 'kit')),
  firmware text,
  latitude double precision,
  longitude double precision,
  status text not null default 'active' check (status in ('active', 'offline', 'maintenance')),
  ingest_token uuid not null default gen_random_uuid(),
  created_at timestamptz not null default now()
);

create unique index if not exists stations_ingest_token_idx on public.stations (ingest_token);

-- ---------------------------------------------------------------------------
-- Station <-> sensor type selections
-- ---------------------------------------------------------------------------
create table if not exists public.station_sensors (
  id uuid primary key default gen_random_uuid(),
  station_id uuid not null references public.stations (id) on delete cascade,
  sensor_type_id uuid not null references public.sensor_types (id) on delete cascade,
  unique (station_id, sensor_type_id)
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
-- Device ingestion RPC — lets a physical station post a reading using only
-- its private ingest_token (no user session required). This is what
-- Arduino/ESP32/ESP8266/Raspberry Pi firmware should call over HTTPS via
-- the Supabase REST RPC endpoint: POST /rest/v1/rpc/ingest_reading
-- ---------------------------------------------------------------------------
create or replace function public.ingest_reading(
  p_ingest_token uuid,
  p_soil_moisture numeric default null,
  p_temperature numeric default null,
  p_humidity numeric default null,
  p_pressure numeric default null,
  p_rainfall numeric default null,
  p_light numeric default null,
  p_battery_voltage numeric default null
)
returns public.readings
language plpgsql
security definer
set search_path = public
as $$
declare
  v_station_id uuid;
  v_reading public.readings;
begin
  select id into v_station_id from public.stations where ingest_token = p_ingest_token;

  if v_station_id is null then
    raise exception 'invalid ingest token';
  end if;

  update public.stations set status = 'active' where id = v_station_id;

  insert into public.readings (
    station_id, soil_moisture, temperature, humidity, pressure, rainfall, light, battery_voltage
  ) values (
    v_station_id, p_soil_moisture, p_temperature, p_humidity, p_pressure, p_rainfall, p_light, p_battery_voltage
  ) returning * into v_reading;

  return v_reading;
end;
$$;

grant execute on function public.ingest_reading to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Auto-create a profile row whenever a new auth user signs up
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, account_type)
  values (
    new.id,
    new.raw_user_meta_data ->> 'full_name',
    coalesce(new.raw_user_meta_data ->> 'account_type', 'individual')
  );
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
alter table public.institutions enable row level security;
alter table public.institution_members enable row level security;
alter table public.profiles enable row level security;
alter table public.device_types enable row level security;
alter table public.sensor_types enable row level security;
alter table public.stations enable row level security;
alter table public.station_sensors enable row level security;
alter table public.readings enable row level security;

drop policy if exists "institutions_select_authenticated" on public.institutions;
create policy "institutions_select_authenticated" on public.institutions
  for select using (auth.role() = 'authenticated');

drop policy if exists "institutions_insert_authenticated" on public.institutions;
create policy "institutions_insert_authenticated" on public.institutions
  for insert with check (auth.role() = 'authenticated' and created_by = auth.uid());

drop policy if exists "institutions_update_admin" on public.institutions;
create policy "institutions_update_admin" on public.institutions
  for update using (
    exists (
      select 1 from public.institution_members
      where institution_members.institution_id = institutions.id
        and institution_members.user_id = auth.uid()
        and institution_members.role = 'admin'
    )
  );

drop policy if exists "institution_members_select_authenticated" on public.institution_members;
create policy "institution_members_select_authenticated" on public.institution_members
  for select using (auth.role() = 'authenticated');

drop policy if exists "institution_members_insert_admin" on public.institution_members;
create policy "institution_members_insert_admin" on public.institution_members
  for insert with check (
    user_id = auth.uid()
    or exists (
      select 1 from public.institution_members m
      where m.institution_id = institution_members.institution_id
        and m.user_id = auth.uid()
        and m.role = 'admin'
    )
  );

drop policy if exists "institution_members_update_admin" on public.institution_members;
create policy "institution_members_update_admin" on public.institution_members
  for update using (
    exists (
      select 1 from public.institution_members m
      where m.institution_id = institution_members.institution_id
        and m.user_id = auth.uid()
        and m.role = 'admin'
    )
  );

drop policy if exists "institution_members_delete_admin" on public.institution_members;
create policy "institution_members_delete_admin" on public.institution_members
  for delete using (
    exists (
      select 1 from public.institution_members m
      where m.institution_id = institution_members.institution_id
        and m.user_id = auth.uid()
        and m.role = 'admin'
    )
  );

drop policy if exists "profiles_select_authenticated" on public.profiles;
create policy "profiles_select_authenticated" on public.profiles
  for select using (auth.role() = 'authenticated');

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

drop policy if exists "device_types_select_all" on public.device_types;
create policy "device_types_select_all" on public.device_types
  for select using (true);

drop policy if exists "sensor_types_select_all" on public.sensor_types;
create policy "sensor_types_select_all" on public.sensor_types
  for select using (true);

drop policy if exists "stations_select_authenticated" on public.stations;
create policy "stations_select_authenticated" on public.stations
  for select using (auth.role() = 'authenticated');

drop policy if exists "stations_insert_own" on public.stations;
create policy "stations_insert_own" on public.stations
  for insert with check (auth.uid() = owner_id);

drop policy if exists "stations_update_own" on public.stations;
create policy "stations_update_own" on public.stations
  for update using (auth.uid() = owner_id);

drop policy if exists "stations_delete_own" on public.stations;
create policy "stations_delete_own" on public.stations
  for delete using (auth.uid() = owner_id);

drop policy if exists "station_sensors_select_authenticated" on public.station_sensors;
create policy "station_sensors_select_authenticated" on public.station_sensors
  for select using (auth.role() = 'authenticated');

drop policy if exists "station_sensors_insert_own" on public.station_sensors;
create policy "station_sensors_insert_own" on public.station_sensors
  for insert with check (
    exists (
      select 1 from public.stations
      where stations.id = station_id and stations.owner_id = auth.uid()
    )
  );

drop policy if exists "station_sensors_delete_own" on public.station_sensors;
create policy "station_sensors_delete_own" on public.station_sensors
  for delete using (
    exists (
      select 1 from public.stations
      where stations.id = station_id and stations.owner_id = auth.uid()
    )
  );

drop policy if exists "readings_select_authenticated" on public.readings;
create policy "readings_select_authenticated" on public.readings
  for select using (auth.role() = 'authenticated');

drop policy if exists "readings_insert_own_station" on public.readings;
create policy "readings_insert_own_station" on public.readings
  for insert with check (
    exists (
      select 1 from public.stations
      where stations.id = station_id and stations.owner_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- Seed data (optional — safe to run once, uses on conflict do nothing)
-- ---------------------------------------------------------------------------
insert into public.institutions (name, kind, city, state, verified)
values
  ('Lincoln STEM Academy', 'school', 'Portland', 'OR', true),
  ('Riverbend Middle School', 'school', 'Boulder', 'CO', true),
  ('Huygens Research Institute', 'nonprofit', 'Cambridge', 'MA', true)
on conflict do nothing;

insert into public.device_types (slug, name, category, connectivity, description)
values
  ('arduino-uno-wifi', 'Arduino Uno WiFi Rev2', 'microcontroller', 'wifi', 'Entry-level Arduino board with onboard WiFi, ideal for a first station.'),
  ('esp32', 'ESP32 DevKit', 'microcontroller', 'wifi', 'Dual-core WiFi + BLE microcontroller, the most popular SoilForce build.'),
  ('esp8266', 'ESP8266 NodeMCU', 'microcontroller', 'wifi', 'Low-cost WiFi microcontroller for single-sensor deployments.'),
  ('raspberry-pi', 'Raspberry Pi (3/4/Zero 2 W)', 'sbc', 'wifi', 'Full Linux SBC for stations running local logging, cameras, or ML.'),
  ('lorawan-node', 'LoRaWAN Field Node', 'kit', 'lorawan', 'Long-range, low-power node for remote deployments without WiFi.'),
  ('soilforce-kit-v1', 'Huygens SoilForce Starter Kit', 'kit', 'wifi', 'Pre-assembled kit shipped by Huygens Labs, ESP32-based.')
on conflict (slug) do nothing;

insert into public.sensor_types (slug, name, unit, category)
values
  ('soil-moisture', 'Soil Moisture', '%', 'soil'),
  ('temperature', 'Air Temperature', '°C', 'atmosphere'),
  ('humidity', 'Relative Humidity', '%', 'atmosphere'),
  ('pressure', 'Barometric Pressure', 'hPa', 'atmosphere'),
  ('rainfall', 'Rainfall', 'mm', 'precipitation'),
  ('light', 'Light Intensity', 'lux', 'radiation'),
  ('soil-temperature', 'Soil Temperature', '°C', 'soil'),
  ('soil-ph', 'Soil pH', 'pH', 'soil'),
  ('wind-speed', 'Wind Speed', 'm/s', 'atmosphere'),
  ('uv-index', 'UV Index', 'index', 'radiation')
on conflict (slug) do nothing;
