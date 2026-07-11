-- Huygens SoilForce — Supabase schema
-- Run this in the Supabase SQL Editor (Project > SQL Editor > New query).
-- Safe to re-run: uses IF NOT EXISTS / CREATE OR REPLACE /
-- DROP-THEN-CREATE for policies and triggers.
-- Last updated: July 2026

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Institutions (schools, universities, agencies, companies, nonprofits)
-- ---------------------------------------------------------------------------
create table if not exists public.institutions (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  kind        text not null default 'school'
                check (kind in ('school', 'university', 'agency', 'company', 'nonprofit', 'other')),
  city        text,
  state       text,
  country     text,
  website     text,
  verified    boolean not null default false,
  created_by  uuid references auth.users (id) on delete set null,
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Institution members
-- ---------------------------------------------------------------------------
create table if not exists public.institution_members (
  id              uuid primary key default gen_random_uuid(),
  institution_id  uuid not null references public.institutions (id) on delete cascade,
  user_id         uuid not null references auth.users (id) on delete cascade,
  role            text not null default 'member' check (role in ('admin', 'member')),
  invited_email   text,
  status          text not null default 'active' check (status in ('active', 'pending', 'removed')),
  created_at      timestamptz not null default now(),
  unique (institution_id, user_id)
);

-- ---------------------------------------------------------------------------
-- Profiles (extends auth.users)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  full_name     text,
  account_type  text not null default 'individual'
                  check (account_type in ('individual', 'student', 'educator', 'researcher', 'hobbyist', 'institution_admin')),
  institution_id  uuid references public.institutions (id) on delete set null,
  bio           text,
  location      text,
  created_at    timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Reference: device types
-- ---------------------------------------------------------------------------
create table if not exists public.device_types (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique,
  name          text not null,
  category      text not null check (category in ('microcontroller', 'sbc', 'kit')),
  connectivity  text not null default 'wifi'
                  check (connectivity in ('wifi', 'lorawan', 'cellular', 'ethernet', 'bluetooth')),
  description   text
);

-- ---------------------------------------------------------------------------
-- Reference: sensor types
-- ---------------------------------------------------------------------------
create table if not exists public.sensor_types (
  id        uuid primary key default gen_random_uuid(),
  slug      text not null unique,
  name      text not null,
  unit      text not null,
  category  text not null default 'environmental'
);

-- ---------------------------------------------------------------------------
-- Stations
-- NOTE: status defaults to 'offline'. It flips to 'active' the first time
--       the device calls ingest_reading successfully.
-- ---------------------------------------------------------------------------
create table if not exists public.stations (
  id              uuid primary key default gen_random_uuid(),
  owner_id        uuid not null references auth.users (id) on delete cascade,
  institution_id  uuid references public.institutions (id) on delete set null,
  device_type_id  uuid references public.device_types (id) on delete set null,
  name            text not null,
  station_type    text not null default 'diy' check (station_type in ('diy', 'kit')),
  firmware        text,
  latitude        double precision,
  longitude       double precision,
  status          text not null default 'offline' check (status in ('active', 'offline', 'maintenance')),
  ingest_token    uuid not null default gen_random_uuid(),
  last_reading_at timestamptz,
  created_at      timestamptz not null default now()
);

create unique index if not exists stations_ingest_token_idx on public.stations (ingest_token);
create index if not exists stations_owner_id_idx on public.stations (owner_id);
create index if not exists stations_status_idx on public.stations (status);

-- ---------------------------------------------------------------------------
-- Station <-> sensor type junction
-- ---------------------------------------------------------------------------
create table if not exists public.station_sensors (
  id              uuid primary key default gen_random_uuid(),
  station_id      uuid not null references public.stations (id) on delete cascade,
  sensor_type_id  uuid not null references public.sensor_types (id) on delete cascade,
  unique (station_id, sensor_type_id)
);

-- ---------------------------------------------------------------------------
-- Readings
-- Columns mirror every supported sensor type. Devices send only the fields
-- they have hardware for; all sensor columns are nullable.
-- ---------------------------------------------------------------------------
create table if not exists public.readings (
  id              uuid primary key default gen_random_uuid(),
  station_id      uuid not null references public.stations (id) on delete cascade,
  recorded_at     timestamptz not null default now(),
  -- Soil
  soil_moisture   numeric,   -- %
  soil_temperature numeric,  -- °C
  soil_ph         numeric,   -- pH
  -- Atmosphere
  temperature     numeric,   -- °C  (air)
  humidity        numeric,   -- %
  pressure        numeric,   -- hPa
  wind_speed      numeric,   -- m/s
  -- Precipitation
  rainfall        numeric,   -- mm
  -- Radiation
  light           numeric,   -- lux
  uv_index        numeric,   -- index
  -- Device health
  battery_voltage numeric,   -- V
  created_at      timestamptz not null default now()
);

create index if not exists readings_station_id_recorded_at_idx
  on public.readings (station_id, recorded_at desc);

-- ---------------------------------------------------------------------------
-- Ingestion RPC
-- Called directly by hardware over HTTPS. No user session required — the
-- device authenticates with its private ingest_token only.
-- POST /rest/v1/rpc/ingest_reading
-- ---------------------------------------------------------------------------
create or replace function public.ingest_reading(
  p_ingest_token    uuid,
  -- Soil
  p_soil_moisture   numeric default null,
  p_soil_temperature numeric default null,
  p_soil_ph         numeric default null,
  -- Atmosphere
  p_temperature     numeric default null,
  p_humidity        numeric default null,
  p_pressure        numeric default null,
  p_wind_speed      numeric default null,
  -- Precipitation
  p_rainfall        numeric default null,
  -- Radiation
  p_light           numeric default null,
  p_uv_index        numeric default null,
  -- Device health
  p_battery_voltage numeric default null
)
returns public.readings
language plpgsql
security definer
set search_path = public
as $$
declare
  v_station_id  uuid;
  v_reading     public.readings;
begin
  select id into v_station_id
    from public.stations
   where ingest_token = p_ingest_token;

  if v_station_id is null then
    raise exception 'invalid ingest token';
  end if;

  -- Mark station as active and record the timestamp of this reading
  update public.stations
     set status          = 'active',
         last_reading_at = now()
   where id = v_station_id;

  insert into public.readings (
    station_id,
    soil_moisture, soil_temperature, soil_ph,
    temperature, humidity, pressure, wind_speed,
    rainfall,
    light, uv_index,
    battery_voltage
  ) values (
    v_station_id,
    p_soil_moisture, p_soil_temperature, p_soil_ph,
    p_temperature, p_humidity, p_pressure, p_wind_speed,
    p_rainfall,
    p_light, p_uv_index,
    p_battery_voltage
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
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Network summary view (used by dashboard and landing page stats)
-- ---------------------------------------------------------------------------
create or replace view public.network_summary as
select
  count(*)                                          as total_stations,
  count(*) filter (where status = 'active')         as active_stations,
  count(*) filter (where status = 'offline')        as offline_stations,
  count(distinct owner_id)                          as total_contributors,
  count(distinct institution_id)
    filter (where institution_id is not null)       as total_institutions
from public.stations;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.institutions       enable row level security;
alter table public.institution_members enable row level security;
alter table public.profiles            enable row level security;
alter table public.device_types        enable row level security;
alter table public.sensor_types        enable row level security;
alter table public.stations            enable row level security;
alter table public.station_sensors     enable row level security;
alter table public.readings            enable row level security;

-- Institutions
drop policy if exists "institutions_select_authenticated"  on public.institutions;
create policy "institutions_select_authenticated" on public.institutions
  for select using (auth.role() = 'authenticated');

drop policy if exists "institutions_insert_authenticated"  on public.institutions;
create policy "institutions_insert_authenticated" on public.institutions
  for insert with check (auth.role() = 'authenticated' and created_by = auth.uid());

drop policy if exists "institutions_update_admin"          on public.institutions;
create policy "institutions_update_admin" on public.institutions
  for update using (
    exists (
      select 1 from public.institution_members
       where institution_members.institution_id = institutions.id
         and institution_members.user_id        = auth.uid()
         and institution_members.role           = 'admin'
    )
  );

-- Institution members
drop policy if exists "institution_members_select_authenticated" on public.institution_members;
create policy "institution_members_select_authenticated" on public.institution_members
  for select using (auth.role() = 'authenticated');

drop policy if exists "institution_members_insert_admin"         on public.institution_members;
create policy "institution_members_insert_admin" on public.institution_members
  for insert with check (
    user_id = auth.uid()
    or exists (
      select 1 from public.institution_members m
       where m.institution_id = institution_members.institution_id
         and m.user_id        = auth.uid()
         and m.role           = 'admin'
    )
  );

drop policy if exists "institution_members_update_admin"         on public.institution_members;
create policy "institution_members_update_admin" on public.institution_members
  for update using (
    exists (
      select 1 from public.institution_members m
       where m.institution_id = institution_members.institution_id
         and m.user_id        = auth.uid()
         and m.role           = 'admin'
    )
  );

drop policy if exists "institution_members_delete_admin"         on public.institution_members;
create policy "institution_members_delete_admin" on public.institution_members
  for delete using (
    exists (
      select 1 from public.institution_members m
       where m.institution_id = institution_members.institution_id
         and m.user_id        = auth.uid()
         and m.role           = 'admin'
    )
  );

-- Profiles
drop policy if exists "profiles_select_authenticated" on public.profiles;
create policy "profiles_select_authenticated" on public.profiles
  for select using (auth.role() = 'authenticated');

drop policy if exists "profiles_update_own"           on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

-- Device types — public read (needed for registration form + landing page)
drop policy if exists "device_types_select_all" on public.device_types;
create policy "device_types_select_all" on public.device_types
  for select using (true);

-- Sensor types — public read
drop policy if exists "sensor_types_select_all" on public.sensor_types;
create policy "sensor_types_select_all" on public.sensor_types
  for select using (true);

-- Stations — authenticated users see all (for network map);
--            anyone can read non-sensitive fields for the public map
drop policy if exists "stations_select_authenticated" on public.stations;
create policy "stations_select_authenticated" on public.stations
  for select using (auth.role() = 'authenticated');

-- Allow anon to read stations that have a lat/lng (public network map)
drop policy if exists "stations_select_public_map" on public.stations;
create policy "stations_select_public_map" on public.stations
  for select using (latitude is not null and longitude is not null);

drop policy if exists "stations_insert_own" on public.stations;
create policy "stations_insert_own" on public.stations
  for insert with check (auth.uid() = owner_id);

drop policy if exists "stations_update_own" on public.stations;
create policy "stations_update_own" on public.stations
  for update using (auth.uid() = owner_id);

drop policy if exists "stations_delete_own" on public.stations;
create policy "stations_delete_own" on public.stations
  for delete using (auth.uid() = owner_id);

-- Station sensors
drop policy if exists "station_sensors_select_authenticated" on public.station_sensors;
create policy "station_sensors_select_authenticated" on public.station_sensors
  for select using (auth.role() = 'authenticated');

drop policy if exists "station_sensors_insert_own" on public.station_sensors;
create policy "station_sensors_insert_own" on public.station_sensors
  for insert with check (
    exists (
      select 1 from public.stations
       where stations.id       = station_id
         and stations.owner_id = auth.uid()
    )
  );

drop policy if exists "station_sensors_delete_own" on public.station_sensors;
create policy "station_sensors_delete_own" on public.station_sensors
  for delete using (
    exists (
      select 1 from public.stations
       where stations.id       = station_id
         and stations.owner_id = auth.uid()
    )
  );

-- Readings — authenticated users see all; anon can read recent public readings
--            (for the public data explorer / network map popups)
drop policy if exists "readings_select_authenticated" on public.readings;
create policy "readings_select_authenticated" on public.readings
  for select using (auth.role() = 'authenticated');

drop policy if exists "readings_select_public" on public.readings;
create policy "readings_select_public" on public.readings
  for select using (
    exists (
      select 1 from public.stations
       where stations.id       = station_id
         and stations.latitude is not null
         and stations.longitude is not null
    )
  );

drop policy if exists "readings_insert_own_station" on public.readings;
create policy "readings_insert_own_station" on public.readings
  for insert with check (
    exists (
      select 1 from public.stations
       where stations.id       = station_id
         and stations.owner_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- Seed data (safe to re-run — on conflict do nothing)
-- ---------------------------------------------------------------------------
insert into public.institutions (name, kind, city, state, country, verified)
values
  ('Lincoln STEM Academy',       'school',    'Portland',  'OR', 'US', true),
  ('Riverbend Middle School',    'school',    'Boulder',   'CO', 'US', true),
  ('Huygens Research Institute', 'nonprofit', 'Cambridge', 'MA', 'US', true)
on conflict do nothing;

insert into public.device_types (slug, name, category, connectivity, description)
values
  ('esp32',           'ESP32 DevKit',                  'microcontroller', 'wifi',    'Dual-core WiFi + BLE microcontroller, the most popular SoilForce build.'),
  ('esp8266',         'ESP8266 NodeMCU',               'microcontroller', 'wifi',    'Low-cost WiFi microcontroller for single-sensor deployments.'),
  ('arduino-uno-wifi','Arduino Uno WiFi Rev2',         'microcontroller', 'wifi',    'Entry-level Arduino board with onboard WiFi, ideal for a first station.'),
  ('raspberry-pi',    'Raspberry Pi (3 / 4 / Zero 2W)','sbc',            'wifi',    'Full Linux SBC for stations with local logging, camera, or ML.'),
  ('lorawan-node',    'LoRaWAN Field Node',            'microcontroller', 'lorawan', 'Long-range, low-power node for remote deployments without WiFi.'),
  ('soilforce-kit-v1','Huygens SoilForce Starter Kit', 'kit',            'wifi',    'Pre-assembled kit shipped by Huygens Labs, ESP32-based.')
on conflict (slug) do nothing;

insert into public.sensor_types (slug, name, unit, category)
values
  ('soil-moisture',    'Soil Moisture',       '%',       'soil'),
  ('soil-temperature', 'Soil Temperature',    '°C',      'soil'),
  ('soil-ph',          'Soil pH',             'pH',      'soil'),
  ('temperature',      'Air Temperature',     '°C',      'atmosphere'),
  ('humidity',         'Relative Humidity',   '%',       'atmosphere'),
  ('pressure',         'Barometric Pressure', 'hPa',     'atmosphere'),
  ('wind-speed',       'Wind Speed',          'm/s',     'atmosphere'),
  ('rainfall',         'Rainfall',            'mm',      'precipitation'),
  ('light',            'Light Intensity',     'lux',     'radiation'),
  ('uv-index',         'UV Index',            'index',   'radiation')
on conflict (slug) do nothing;
