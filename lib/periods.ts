import type { Flight } from "./types/flight.ts";

type Dated = Pick<Flight, "flight_date" | "distance_miles">;
export type Period = { key: string; label: string; name: string; flights: number; miles: number };

const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export const yearOf = (flight: Pick<Flight, "flight_date">) => flight.flight_date?.slice(0, 4) ?? null;

/** The years that have flights, the newest first. */
export function flightYears(flights: Pick<Flight, "flight_date">[]) {
  return Array.from(new Set(flights.flatMap((flight) => yearOf(flight) ?? [])))
    .sort()
    .reverse();
}

function fill(periods: Omit<Period, "flights" | "miles">[], flights: Dated[], keyOf: (date: string) => string) {
  const result = new Map(periods.map((period) => [period.key, { ...period, flights: 0, miles: 0 }]));

  for (const flight of flights) {
    const period = flight.flight_date && result.get(keyOf(flight.flight_date));

    if (period) {
      period.flights++;
      period.miles += Number(flight.distance_miles || 0);
    }
  }
  return Array.from(result.values());
}

/** Every year from the first to the last flight, years without a flight included. */
export function byYear(flights: Dated[]): Period[] {
  const years = flightYears(flights).map(Number);
  if (years.length === 0) return [];

  const first = years[years.length - 1];
  const periods = Array.from({ length: years[0] - first + 1 }, (_, i) => {
    const year = String(first + i).padStart(4, "0");
    return { key: year, label: year, name: year };
  });

  return fill(periods, flights, (date) => date.slice(0, 4));
}

/** The twelve months of one year. */
export function byMonth(flights: Dated[], year: string): Period[] {
  const periods = monthNames.map((month, i) => ({
    key: `${year}-${String(i + 1).padStart(2, "0")}`,
    label: month.slice(0, 3),
    name: `${month} ${year}`,
  }));

  return fill(periods, flights, (date) => date.slice(0, 7));
}

/** A round number at or above the largest value, for the top line of a chart. */
export function niceMaximum(value: number) {
  if (value <= 4) return 4;

  const power = 10 ** Math.floor(Math.log10(value));
  return [1, 2, 4, 5, 6, 8, 10].map((step) => step * power).find((step) => step >= value && step % 2 === 0) ?? value;
}
