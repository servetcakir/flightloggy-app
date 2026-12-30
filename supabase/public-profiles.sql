-- Lets people publish a profile with totals from their flights.
-- Run it once in the Supabase SQL Editor, before publishing the app version
-- that uses it. Safe to run again, and saved data is not changed.
--
-- Nobody gets a public profile from this: each person makes their own, and it
-- stays private until they turn it on. The flights table stays closed. Visitors
-- can only call public_profile(), which returns totals and never single flights.

create table if not exists public.public_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique,
  is_public boolean not null default false,
  show_years boolean not null default true,
  show_airlines boolean not null default true,
  show_aircraft boolean not null default true,
  -- These two say more about a person, so they start turned off.
  show_photo boolean not null default false,
  show_places boolean not null default false,

  constraint username_format check (
    char_length(username) between 3 and 30 and username ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
  ),
  -- Names that could pass for the site itself.
  constraint username_allowed check (
    username not in ('admin', 'administrator', 'flightloggy', 'help', 'moderator', 'official', 'security', 'staff', 'support')
  )
);

alter table public.public_profiles enable row level security;

revoke all on public.public_profiles from public, anon, authenticated;
grant select, insert, update, delete on public.public_profiles to authenticated;

drop policy if exists "Users can view their own public profile" on public.public_profiles;
create policy "Users can view their own public profile"
  on public.public_profiles for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can add their own public profile" on public.public_profiles;
create policy "Users can add their own public profile"
  on public.public_profiles for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can change their own public profile" on public.public_profiles;
create policy "Users can change their own public profile"
  on public.public_profiles for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own public profile" on public.public_profiles;
create policy "Users can delete their own public profile"
  on public.public_profiles for delete to authenticated
  using (auth.uid() = user_id);

-- What a visitor sees. Returns null for a name nobody has and for a private
-- profile alike. The owner also gets it while it is private, as a preview.
--
-- It runs with the rights of its owner and so passes the row level security on
-- flights. Everything it returns is public: add nothing here that is not.
create or replace function public.public_profile(profile_username text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  profile public.public_profiles;
  -- Newer flights would tell when somebody is away from home.
  last_day date := current_date - 7;
  result jsonb;
begin
  select p.* into profile
  from public.public_profiles p
  where p.username = lower(profile_username)
    and (p.is_public or p.user_id = auth.uid())
    and not exists (select 1 from public.deleted_accounts d where d.user_id = p.user_id);

  if not found then
    return null;
  end if;

  select jsonb_build_object(
    'username', profile.username,
    'is_public', profile.is_public,
    -- Only a name the person saved. The app falls back to the email address.
    'display_name', (
      select nullif(left(btrim(u.raw_user_meta_data ->> 'display_name'), 60), '')
      from auth.users u where u.id = profile.user_id
    ),
    'flights', count(*),
    'miles', coalesce(sum(f.distance_miles), 0),
    'minutes', coalesce(sum(f.duration_minutes), 0),
    'countries', (
      select count(distinct a.country)
      from public.flights c
      join public.airports a on a.iata_code in (c.departure_airport, c.arrival_airport)
      where c.user_id = profile.user_id and c.flight_date <= last_day
    )
  ) into result
  from public.flights f
  where f.user_id = profile.user_id and f.flight_date <= last_day;

  if profile.show_photo then
    -- From storage, because the address in the user's own data can be anything.
    result := result || jsonb_build_object('photo', (
      select o.name from storage.objects o
      where o.bucket_id = 'avatars' and o.name like profile.user_id::text || '/%'
      order by o.created_at desc limit 1
    ));
  end if;

  if profile.show_years then
    result := result || jsonb_build_object('years', (
      select coalesce(jsonb_agg(jsonb_build_object('year', y.year, 'flights', y.flights, 'miles', y.miles) order by y.year), '[]')
      from (
        select extract(year from f.flight_date)::int as year, count(*) as flights, coalesce(sum(f.distance_miles), 0) as miles
        from public.flights f
        where f.user_id = profile.user_id and f.flight_date <= last_day
        group by 1
      ) y
    ));
  end if;

  if profile.show_airlines then
    result := result || jsonb_build_object('airlines', (
      select coalesce(jsonb_agg(jsonb_build_object('name', x.airline_name, 'count', x.flights) order by x.flights desc, x.airline_name), '[]')
      from (
        select f.airline_name, count(*) as flights
        from public.flights f
        where f.user_id = profile.user_id and f.flight_date <= last_day and f.airline_name <> ''
        group by 1
      ) x
    ));
  end if;

  if profile.show_aircraft then
    result := result || jsonb_build_object('aircraft', (
      select coalesce(jsonb_agg(jsonb_build_object('name', x.aircraft_type, 'count', x.flights) order by x.flights desc, x.aircraft_type), '[]')
      from (
        select f.aircraft_type, count(*) as flights
        from public.flights f
        where f.user_id = profile.user_id and f.flight_date <= last_day and f.aircraft_type <> ''
        group by 1
      ) x
    ));
  end if;

  if profile.show_places then
    -- A route is the same in both directions. Unknown airport codes are left out.
    result := result || jsonb_build_object('routes', (
      select coalesce(jsonb_agg(jsonb_build_object('from', x.one, 'to', x.other, 'count', x.flights) order by x.flights desc, x.one, x.other), '[]')
      from (
        select least(a.iata_code, b.iata_code) as one, greatest(a.iata_code, b.iata_code) as other, count(*) as flights
        from public.flights f
        join public.airports a on a.iata_code = f.departure_airport
        join public.airports b on b.iata_code = f.arrival_airport
        where f.user_id = profile.user_id and f.flight_date <= last_day
        group by 1, 2
      ) x
    ));
  end if;

  return result;
end;
$$;

revoke execute on function public.public_profile(text) from public;
grant execute on function public.public_profile(text) to anon, authenticated;

-- Lets the API see the new table and function right away.
notify pgrst, 'reload schema';
