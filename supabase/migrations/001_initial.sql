-- Ride app v1 schema sketch (private circle).
-- Apply in Supabase SQL editor or via supabase db push once the project exists.
-- RLS: riders only see/write their own rows. Routes private by default (R12).

create extension if not exists "pgcrypto";

create type public.vehicle_type as enum (
  'car', 'bike', 'scooter', 'truck', 'bus', 'van', 'other'
);

create type public.mood_tag as enum ('highway', 'scenic', 'ghats', 'city');

create type public.route_privacy as enum ('private', 'public');

create type public.drive_status as enum (
  'recording', 'pending_keep', 'kept', 'discarded'
);

create type public.drive_source as enum ('background', 'manual');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);

create table public.vehicles (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  type public.vehicle_type not null,
  plate text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.drives (
  id uuid primary key default gen_random_uuid(),
  rider_id uuid not null references public.profiles (id) on delete cascade,
  vehicle_id uuid references public.vehicles (id) on delete set null,
  status public.drive_status not null default 'recording',
  source public.drive_source not null,
  started_at timestamptz not null,
  ended_at timestamptz,
  created_at timestamptz not null default now()
);

-- GPS/speed samples for path replay + heatmap (R6). Discarded drives should be deleted (R10).
create table public.drive_points (
  id bigserial primary key,
  drive_id uuid not null references public.drives (id) on delete cascade,
  recorded_at timestamptz not null,
  lat double precision not null,
  lng double precision not null,
  speed_mps double precision
);

create table public.routes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  drive_id uuid references public.drives (id) on delete set null,
  name text not null,
  mood public.mood_tag not null,
  notes text,
  privacy public.route_privacy not null default 'private',
  created_at timestamptz not null default now()
);

create index vehicles_owner_idx on public.vehicles (owner_id);
create index drives_rider_idx on public.drives (rider_id, created_at desc);
create index drive_points_drive_idx on public.drive_points (drive_id, recorded_at);
create index routes_owner_idx on public.routes (owner_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.vehicles enable row level security;
alter table public.drives enable row level security;
alter table public.drive_points enable row level security;
alter table public.routes enable row level security;

create policy "profiles_select_own"
  on public.profiles for select using (auth.uid() = id);
create policy "profiles_update_own"
  on public.profiles for update using (auth.uid() = id);

create policy "vehicles_owner_all"
  on public.vehicles for all
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "drives_rider_all"
  on public.drives for all
  using (auth.uid() = rider_id)
  with check (auth.uid() = rider_id);

create policy "drive_points_via_drive"
  on public.drive_points for all
  using (
    exists (
      select 1 from public.drives d
      where d.id = drive_id and d.rider_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.drives d
      where d.id = drive_id and d.rider_id = auth.uid()
    )
  );

-- v1: private routes only exposed to owner (public discovery deferred).
create policy "routes_owner_all"
  on public.routes for all
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id and privacy = 'private');

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.email));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
