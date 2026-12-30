# FlightLoggy

A personal flight logbook. Users record their flights and see their routes, miles, hours and airlines.

[flightloggy.com](https://flightloggy.com)

## Features

- Add, edit, search and delete flights, and export them to CSV
- Distances from airport coordinates, using the haversine formula
- Flight times across time zones
- A map of flown routes
- Stats for all time or one year: flights and miles, airlines, aircraft, airports and routes
- Installs on a phone or computer, with its own icon and window
- A picture of each year to download or share, with the routes drawn on a globe
- A timeline of every flight, with first flights, new countries and earned badges
- Achievements and a profile photo

## Built with

Next.js (App Router), TypeScript, Tailwind CSS, Supabase (PostgreSQL, Auth, Storage), Leaflet and Luxon.

## How data is protected

The browser talks to Supabase directly with a public key, so access control lives in the database. Row level security limits every flight to the user who owns it. The policies are in [`supabase/schema.sql`](supabase/schema.sql).

Public profiles are off until a person turns theirs on. Visitors never reach the flights table: one database function, in [`supabase/public-profiles.sql`](supabase/public-profiles.sql), returns totals and earned badges only.

## Airline list

Common airlines are hand-picked in `lib/data/airlines.ts`. The rest, in `lib/data/more-airlines.ts`, come from [Wikidata](https://www.wikidata.org) (CC0). A flight number such as `B6 123` fills in the airline.

## Run it locally

You need Node.js 20 or newer and a [Supabase](https://supabase.com) project.

1. Run `supabase/schema.sql`, then `supabase/delete-account.sql`, in the Supabase SQL Editor. Then run `supabase/public-profiles.sql`. A database made before January 2027 also needs `supabase/add-flight-extras.sql`.
2. Import `cleaned-airports.csv` into the `airports` table.
3. Install and start the app:

```bash
npm install
cp .env.example .env.local   # then add your project URL and publishable key
npm run dev
```

Open `http://localhost:3000`. Run the tests with `npm test` (Node.js 22.18 or newer). GitHub runs the lint, the tests and the build on every push to `main` and every pull request.

## Map and airport data

The map draws `public/world.json`, simplified country shapes from [Natural Earth](https://www.naturalearthdata.com) (public domain). It needs no API key or tile server.

Airport data comes from [OurAirports](https://ourairports.com/data/) (public domain). `cleaned-airports.csv` is ready to import. To rebuild it, download `airports.csv` from OurAirports into the project folder. Two scripts prepare it:

- `node scripts/clean-airports.js` keeps large and medium airports that have an IATA code
- `node scripts/fill-timezones.js` adds missing time zones to the `airports` table. It needs `SUPABASE_SECRET_KEY` in `.env.local`

## Airline logos

Airline logos are trademarks of the airlines, so they are not included. To show them, add square PNG files named by IATA code, such as `public/airlines/TK.png`. The app hides any logo it cannot find.
