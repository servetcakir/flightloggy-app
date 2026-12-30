import { getAchievements, inFlownOrder, type Achievement, type Countries } from "./achievements.ts";
import type { Flight } from "./types/flight.ts";

export type TimelineEntry = {
  flight: Flight;
  isFirst: boolean;
  /** Countries reached for the first time. */
  newCountries: string[];
  badges: Achievement[];
};
export type TimelineYear = { year: string | null; entries: TimelineEntry[] };

/** Flights by year, the newest first, with what was new on each of them. */
export function buildTimeline(flights: Flight[], countries: Countries): TimelineYear[] {
  const achievements = getAchievements(flights, countries).filter((item) => item.unlocked);
  const visited = new Set<string>();
  const years: TimelineYear[] = [];

  inFlownOrder(flights).forEach((flight, index) => {
    const newCountries: string[] = [];

    for (const code of [flight.departure_airport, flight.arrival_airport]) {
      const country = code && countries[code];
      if (!country || visited.has(country)) continue;

      visited.add(country);
      // The first flight starts where the person already was.
      if (index > 0 || code !== flight.departure_airport) newCountries.push(country);
    }

    const year = flight.flight_date?.slice(0, 4) ?? null;
    if (years.length === 0 || years[years.length - 1].year !== year) years.push({ year, entries: [] });
    years[years.length - 1].entries.push({
      flight,
      isFirst: index === 0,
      newCountries,
      badges: achievements.filter((item) => item.earnedBy === flight.id),
    });
  });

  return years.reverse().map(({ year, entries }) => ({ year, entries: entries.reverse() }));
}
