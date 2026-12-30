import type { Airport } from "./supabase/flights.ts";
import type { Flight } from "./types/flight.ts";
import { yearOf } from "./periods.ts";
import { canonicalAirline, countValues, longestFlight, summarize } from "./places.ts";

export type LatLon = [latitude: number, longitude: number];
export type RecapRoute = { from: LatLon; to: LatLon; count: number; longest: boolean };
export type Recap = ReturnType<typeof yearRecap>;

const number = (value: number) => Math.round(value).toLocaleString("en-US");
const plural = (value: number, one: string, many: string) => ({
  value: number(value),
  label: Math.round(value) === 1 ? one : many,
});

/** One year of flights in the few facts that fit on a picture. */
export function yearRecap(
  allFlights: Flight[],
  airports: Pick<Airport, "iata_code" | "country" | "latitude" | "longitude">[],
  year: string
) {
  const flights = allFlights.filter((flight) => yearOf(flight) === year);
  const airportByCode = new Map(airports.map((airport) => [airport.iata_code, airport]));
  const { miles, minutes } = summarize(flights);
  const countries = new Set(
    flights.flatMap((flight) =>
      [flight.departure_airport, flight.arrival_airport].flatMap((code) => airportByCode.get(code ?? "")?.country ?? [])
    )
  );

  const farthest = longestFlight(flights);
  const longest =
    farthest?.departure_airport && farthest.arrival_airport
      ? {
          from: farthest.departure_airport,
          to: farthest.arrival_airport,
          miles: `${number(Number(farthest.distance_miles))} miles`,
        }
      : null;

  const routes = new Map<string, RecapRoute>();
  for (const { departure_airport: start, arrival_airport: end } of flights) {
    // One line for both directions.
    const [a, b] = [start ?? "", end ?? ""].sort();
    const from = airportByCode.get(a);
    const to = airportByCode.get(b);
    if (!from || !to || a === b) continue;

    const key = `${a}-${b}`;
    const known = routes.get(key);
    if (known) known.count++;
    else {
      routes.set(key, {
        from: [Number(from.latitude), Number(from.longitude)],
        to: [Number(to.latitude), Number(to.longitude)],
        count: 1,
        longest: longest !== null && [longest.from, longest.to].sort().join("-") === key,
      });
    }
  }

  const [aircraft] = countValues(flights.map((flight) => flight.aircraft_type));
  const [airline] = countValues(flights.map((flight) => flight.airline_name && canonicalAirline(flight.airline_name)));

  return {
    year,
    // Totals that are zero are not known, such as miles of flights saved without a distance.
    totals: [
      { ...plural(flights.length, "flight", "flights"), amount: flights.length },
      { ...plural(miles, "mile", "miles"), amount: miles },
      { ...plural(countries.size, "country", "countries"), amount: countries.size },
      { ...plural(minutes / 60, "hour in the air", "hours in the air"), amount: Math.round(minutes / 60) },
    ].filter(({ amount }) => amount > 0),
    longest,
    aircraft: aircraft ?? null,
    airline: airline ?? null,
    routes: Array.from(routes.values()),
  };
}

const flightCount = (count: number) => `${number(count)} ${count === 1 ? "flight" : "flights"}`;

/** The aircraft flown most, or the airline when no aircraft types are saved. */
export function recapFavorite({ aircraft, airline }: Pick<Recap, "aircraft" | "airline">) {
  const favorite = aircraft ?? airline;

  return (
    favorite && {
      title: aircraft ? "Most flown aircraft" : "Most flown airline",
      name: favorite.name,
      detail: flightCount(favorite.count),
    }
  );
}

/** The same facts in words, for people who cannot see the picture. */
export function recapText(recap: Recap) {
  const favorite = recapFavorite(recap);

  return [
    `${recap.year} in flight: ${recap.totals.map(({ value, label }) => `${value} ${label}`).join(", ")}.`,
    recap.longest && `Longest flight: ${recap.longest.from} to ${recap.longest.to}, ${recap.longest.miles}.`,
    favorite && `${favorite.title}: ${favorite.name}, ${favorite.detail}.`,
  ]
    .filter(Boolean)
    .join(" ");
}
