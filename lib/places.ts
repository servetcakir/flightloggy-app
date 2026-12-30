import { getAirlineByName } from "./data/airlines.ts";
import type { Flight } from "./types/flight.ts";

export const airportHref = (code: string) => `/airports/${encodeURIComponent(code)}`;
export const airlineHref = (name: string) => `/airlines/${encodeURIComponent(name)}`;

/** Reads a value from the address. A hand-typed address can hold a "%" that means nothing. */
export function decodeParam(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/** Flights that start or end at an airport. */
export function flightsAtAirport<T extends Pick<Flight, "departure_airport" | "arrival_airport">>(
  flights: T[],
  code: string
) {
  return flights.filter((flight) => flight.departure_airport === code || flight.arrival_airport === code);
}

/** Flights with an airline, also when it was saved under another of its names, such as "THY". */
export function flightsWithAirline<T extends Pick<Flight, "airline_name">>(flights: T[], name: string) {
  const keys = new Map<string, string>();
  const keyOf = (value: string) => {
    let key = keys.get(value);

    if (key === undefined) {
      key = getAirlineByName(value)?.code ?? value.trim().toLowerCase();
      keys.set(value, key);
    }
    return key;
  };

  return flights.filter((flight) => flight.airline_name && keyOf(flight.airline_name) === keyOf(name));
}

export function summarize(flights: Pick<Flight, "flight_date" | "distance_miles" | "duration_minutes">[]) {
  const dates = flights.flatMap((flight) => flight.flight_date ?? []).sort();

  return {
    miles: flights.reduce((sum, flight) => sum + Number(flight.distance_miles || 0), 0),
    minutes: flights.reduce((sum, flight) => sum + Number(flight.duration_minutes || 0), 0),
    first: dates[0] ?? null,
    latest: dates[dates.length - 1] ?? null,
  };
}

/** How often each value appears, the most common first. */
export function countValues(values: (string | null | undefined)[]) {
  const counts = new Map<string, number>();

  for (const value of values) {
    if (value) counts.set(value, (counts.get(value) ?? 0) + 1);
  }

  return Array.from(counts, ([name, count]) => ({ name, count })).sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name)
  );
}

/** A route is the same in both directions. */
export function routeKey(flight: Pick<Flight, "departure_airport" | "arrival_airport">) {
  const { departure_airport: from, arrival_airport: to } = flight;

  return from && to ? [from, to].sort().join(" – ") : null;
}
