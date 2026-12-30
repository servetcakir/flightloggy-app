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

const airlineNames = new Map<string, string>();

/** One name for an airline that can be saved under several, such as "THY". */
export function canonicalAirline(name: string) {
  let known = airlineNames.get(name);

  if (known === undefined) {
    known = getAirlineByName(name)?.name ?? name.trim();
    airlineNames.set(name, known);
  }
  return known;
}

/** Flights with an airline, whatever name it was saved under. */
export function flightsWithAirline<T extends Pick<Flight, "airline_name">>(flights: T[], name: string) {
  const wanted = canonicalAirline(name).toLowerCase();

  return flights.filter(
    (flight) => flight.airline_name && canonicalAirline(flight.airline_name).toLowerCase() === wanted
  );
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

/** The longest of these flights by distance, or null when no distance is saved. */
export function longestFlight<T extends Pick<Flight, "distance_miles">>(flights: T[]) {
  return flights.reduce<T | null>(
    (longest, flight) => (Number(flight.distance_miles || 0) > Number(longest?.distance_miles || 0) ? flight : longest),
    null
  );
}

/** "12%", or "under 1%" for a small part that would round to zero. */
export function share(part: number, total: number) {
  if (part <= 0 || total <= 0) return "0%";

  const percent = Math.round((part / total) * 100);
  return percent < 1 ? "under 1%" : percent === 100 && part < total ? "99%" : `${percent}%`;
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

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });

/** "US" becomes "United States". Anything that is not a two-letter code stays as it is. */
export function countryName(country: string | null | undefined) {
  if (!country) return null;

  return /^[A-Z]{2}$/.test(country) ? (regionNames.of(country) ?? country) : country;
}
