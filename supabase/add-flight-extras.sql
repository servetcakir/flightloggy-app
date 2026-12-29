-- Adds the optional seat, cabin class and tail number to flights.
-- Run it once in the Supabase SQL Editor, before publishing the app version
-- that uses them. Safe to run again, and saved flights are not changed.
--
-- The row level security policies on flights cover these columns too.

alter table public.flights
  add column if not exists seat text
    check (char_length(seat) <= 10),
  add column if not exists cabin_class text
    check (cabin_class in ('economy', 'premium_economy', 'business', 'first')),
  add column if not exists tail_number text
    check (char_length(tail_number) <= 12);

-- Lets the API see the new columns right away.
notify pgrst, 'reload schema';
