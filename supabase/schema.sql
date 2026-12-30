-- FlightLoggy database setup for a new Supabase project.
-- Run it in the Supabase SQL Editor, then run delete-account.sql and
-- public-profiles.sql, and import cleaned-airports.csv into the airports table.
--
-- The browser talks to Supabase directly, so row level security is what
-- protects user data. Every table needs it.

create table public.airports (
  iata_code text primary key,
  airport_name text not null,
  city text,
  country text,
  latitude double precision not null,
  longitude double precision not null,
  timezone text,
  airport_type text
);

create table public.flights (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid not null references auth.users (id) on delete cascade,
  flight_number text not null,
  flight_date date not null,
  airline_name text not null,
  departure_airport text not null,
  arrival_airport text not null,
  departure_time time not null,
  arrival_time time not null,
  duration_minutes integer,
  distance_miles integer,
  aircraft_type text,
  notes text,
  seat text check (char_length(seat) <= 10),
  cabin_class text check (cabin_class in ('economy', 'premium_economy', 'business', 'first')),
  tail_number text check (char_length(tail_number) <= 12)
);

create index flights_user_id_idx on public.flights (user_id);

-- Accounts closed before deletion removed the sign-in. They cannot log in.
create table public.deleted_accounts (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.airports enable row level security;
alter table public.flights enable row level security;
alter table public.deleted_accounts enable row level security;

-- Airports: public reference data, read only.
create policy "Allow public read access to airports"
  on public.airports for select
  using (true);

-- Flights: each user reaches only their own rows.
create policy "Users can view their own flights"
  on public.flights for select
  using (auth.uid() = user_id);

create policy "Users can insert their own flights"
  on public.flights for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own flights"
  on public.flights for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own flights"
  on public.flights for delete
  using (auth.uid() = user_id);

-- Deleted accounts: users can add and read only their own record.
create policy "Users can insert their own deleted account record"
  on public.deleted_accounts for insert to authenticated
  with check (auth.uid() = user_id);

create policy "Users can read their own deleted account record"
  on public.deleted_accounts for select to authenticated
  using (auth.uid() = user_id);

-- Avatars: photos are public by URL, but only the owner can list, upload,
-- replace or delete files in their own folder.
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true);

create policy "Users can list their own avatar"
  on storage.objects for select to authenticated
  using (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Users can upload their own avatar"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Users can update their own avatar"
  on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1])
  with check (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Users can delete their own avatar"
  on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);
