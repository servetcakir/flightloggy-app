import type { Period } from "./periods.ts";

/** What public_profile() in supabase/public-profiles.sql returns. A part that is turned off is missing. */
export type PublicProfile = {
  username: string;
  is_public: boolean;
  display_name: string | null;
  flights: number;
  miles: number;
  minutes: number;
  countries: number;
  photo?: string | null;
  years?: { year: number; flights: number; miles: number }[];
  airlines?: Count[];
  aircraft?: Count[];
  routes?: { from: string; to: string; count: number }[];
  /** The ids of earned badges, in no fixed order. */
  badges?: string[];
};
type Count = { name: string; count: number };

export const profileHref = (username: string) => `/u/${username}`;

// The database checks the same rules. See supabase/public-profiles.sql.
const reserved = ["admin", "administrator", "flightloggy", "help", "moderator", "official", "security", "staff", "support"];

/** What is wrong with a username, or null when it can be used. */
export function usernameProblem(username: string) {
  if (username.length < 3 || username.length > 30) return "Use 3 to 30 characters.";
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(username)) {
    return "Use only the letters a to z, numbers, and single hyphens between them.";
  }
  if (reserved.includes(username)) return "This username is not available.";
  return null;
}

/** Adds up counts that belong under one name, the most common first. */
export function mergeCounts(counts: Count[], nameOf: (name: string) => string): Count[] {
  const merged = new Map<string, number>();

  for (const { name, count } of counts) merged.set(nameOf(name), (merged.get(nameOf(name)) ?? 0) + count);

  return Array.from(merged, ([name, count]) => ({ name, count })).sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name)
  );
}

/** Flights per airport. A flight that returns to where it started counts once. */
export function airportCounts(routes: { from: string; to: string; count: number }[]) {
  return mergeCounts(
    routes.flatMap(({ from, to, count }) => Array.from(new Set([from, to]), (name) => ({ name, count }))),
    (name) => name
  );
}

/** Every year from the first to the last, years without a flight included. */
export function yearPeriods(years: { year: number; flights: number; miles: number }[]): Period[] {
  if (years.length === 0) return [];

  const byYear = new Map(years.map((item) => [item.year, item]));
  const first = Math.min(...byYear.keys());
  const last = Math.max(...byYear.keys());

  return Array.from({ length: last - first + 1 }, (_, i) => {
    const year = first + i;
    const name = String(year);
    return { key: name, label: name, name, flights: byYear.get(year)?.flights ?? 0, miles: byYear.get(year)?.miles ?? 0 };
  });
}
