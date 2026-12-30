import type { Flight } from "./types/flight.ts";

export type Rarity = "common" | "rare" | "epic" | "legendary";
export type AchievementGroup = "Flights" | "Distance" | "Time" | "Places" | "Aircraft and airlines";
export type AchievementFlight = Omit<Flight, "id" | "flight_number" | "arrival_time" | "notes" | "seat"> & {
  id?: string;
};

/** Country by airport code. */
export type Countries = Record<string, string | null | undefined>;

type Totals = ReturnType<typeof newTally>["totals"];

const badge = <Id extends string>(
  id: Id,
  group: AchievementGroup,
  title: string,
  description: string,
  rarity: Rarity,
  count: keyof Totals,
  target: number
) => ({ id, group, title, description, rarity, count, target });

const definitions = [
  badge("first-flight", "Flights", "First Flight", "Log your first flight.", "common", "flights", 1),
  badge("explorer", "Flights", "Explorer", "Log 10 flights.", "common", "flights", 10),
  badge("aviator", "Flights", "Aviator", "Log 25 flights.", "rare", "flights", 25),
  badge("frequent-flyer", "Flights", "Frequent Flyer", "Log 50 flights.", "rare", "flights", 50),
  badge("jet-setter", "Flights", "Jet Setter", "Log 100 flights.", "epic", "flights", 100),
  badge("legend", "Flights", "FlightLoggy Legend", "Log 250 flights.", "legendary", "flights", 250),

  badge("short-hop", "Distance", "Short Hop", "Take a flight of 200 miles or less.", "common", "shortFlights", 1),
  badge("going-long", "Distance", "Going Long", "Take one flight of 3,000 miles or more.", "common", "longestMiles", 3000),
  badge("ultra-long-haul", "Distance", "Ultra Long Haul", "Take one flight of 7,500 miles or more.", "epic", "longestMiles", 7500),
  badge("around-the-world", "Distance", "Around the World", "Fly 24,901 miles, once around the Earth.", "rare", "miles", 24901),
  badge("long-hauler", "Distance", "Long Hauler", "Fly 50,000 miles.", "epic", "miles", 50000),
  badge("to-the-moon", "Distance", "To the Moon", "Fly 238,855 miles, the distance to the Moon.", "legendary", "miles", 238855),

  badge("early-bird", "Time", "Early Bird", "Take off between 5 and 7 in the morning.", "common", "dawnFlights", 1),
  badge("red-eye", "Time", "Red Eye", "Take off between 10 at night and 5 in the morning.", "common", "nightFlights", 1),
  badge("day-in-the-air", "Time", "A Day in the Air", "Spend 24 hours flying.", "common", "hours", 24),
  badge("week-in-the-air", "Time", "A Week in the Air", "Spend 168 hours flying.", "epic", "hours", 168),
  badge("connecting", "Time", "Connecting", "Take 3 flights on one day.", "rare", "mostInOneDay", 3),
  badge("all-year-round", "Time", "All Year Round", "Fly in every month of the year.", "rare", "months", 12),

  badge("first-border", "Places", "First Border", "Fly from one country to another.", "common", "internationalFlights", 1),
  badge("border-hopper", "Places", "Border Hopper", "Visit 5 countries.", "common", "countries", 5),
  badge("world-explorer", "Places", "World Explorer", "Visit 25 countries.", "epic", "countries", 25),
  badge("global-citizen", "Places", "Global Citizen", "Visit 50 countries.", "legendary", "countries", 50),
  badge("airport-collector", "Places", "Airport Collector", "Use 25 different airports.", "rare", "airports", 25),
  badge("there-and-back", "Places", "There and Back", "Fly a route in both directions.", "common", "returnRoutes", 1),
  badge("second-home", "Places", "Second Home", "Fly the same route 5 times, in either direction.", "rare", "sameRoute", 5),

  badge("airline-collector", "Aircraft and airlines", "Airline Collector", "Fly 10 different airlines.", "rare", "airlines", 10),
  badge("loyal-flyer", "Aircraft and airlines", "Loyal Flyer", "Take 10 flights with one airline.", "common", "sameAirline", 10),
  badge("type-collector", "Aircraft and airlines", "Type Collector", "Fly on 10 different aircraft types.", "rare", "aircraftTypes", 10),
  badge("old-friend", "Aircraft and airlines", "Old Friend", "Fly twice on the same aircraft, by tail number.", "epic", "sameAircraft", 2),
  badge("turning-left", "Aircraft and airlines", "Turning Left", "Fly business or first class.", "rare", "premiumFlights", 1),
];

export type AchievementId = (typeof definitions)[number]["id"];
export type Achievement = Omit<(typeof definitions)[number], "count"> & {
  progress: number;
  unlocked: boolean;
  /** The date of the flight that earned it. Null when locked, or when that flight has no date. */
  earnedOn: string | null;
  /** The id of that flight. */
  earnedBy: string | null;
};

/** Adds up flights one at a time. Every total only ever grows, so an earned badge stays earned. */
function newTally(countries: Countries) {
  const totals = {
    flights: 0,
    miles: 0,
    longestMiles: 0,
    shortFlights: 0,
    hours: 0,
    dawnFlights: 0,
    nightFlights: 0,
    mostInOneDay: 0,
    months: 0,
    internationalFlights: 0,
    countries: 0,
    airports: 0,
    returnRoutes: 0,
    sameRoute: 0,
    airlines: 0,
    sameAirline: 0,
    aircraftTypes: 0,
    sameAircraft: 0,
    premiumFlights: 0,
  };
  const seen = {
    days: new Map<string, number>(),
    months: new Map<string, number>(),
    countries: new Map<string, number>(),
    airports: new Map<string, number>(),
    directions: new Map<string, number>(),
    routes: new Map<string, number>(),
    airlines: new Map<string, number>(),
    types: new Map<string, number>(),
    tails: new Map<string, number>(),
  };
  let minutes = 0;

  function count(map: Map<string, number>, value: string | null | undefined) {
    if (!value) return 0;

    const times = (map.get(value) ?? 0) + 1;
    map.set(value, times);
    return times;
  }

  function add(flight: AchievementFlight) {
    const { departure_airport: from, arrival_airport: to } = flight;
    const miles = Number(flight.distance_miles) || 0;
    const hour = flight.departure_time ? Number(flight.departure_time.slice(0, 2)) : null;

    totals.flights++;
    totals.miles += miles;
    totals.longestMiles = Math.max(totals.longestMiles, miles);
    if (miles > 0 && miles <= 200) totals.shortFlights++;

    minutes += Number(flight.duration_minutes) || 0;
    totals.hours = Math.floor(minutes / 60);
    if (hour !== null && hour >= 5 && hour < 7) totals.dawnFlights++;
    if (hour !== null && (hour >= 22 || hour < 5)) totals.nightFlights++;
    totals.mostInOneDay = Math.max(totals.mostInOneDay, count(seen.days, flight.flight_date));
    count(seen.months, flight.flight_date?.slice(5, 7));
    totals.months = seen.months.size;

    for (const code of [from, to]) {
      count(seen.airports, code);
      count(seen.countries, code && countries[code]);
    }
    totals.airports = seen.airports.size;
    totals.countries = seen.countries.size;

    if (from && to && from !== to) {
      if (countries[from] && countries[to] && countries[from] !== countries[to]) totals.internationalFlights++;
      if (count(seen.directions, `${from}-${to}`) === 1 && seen.directions.has(`${to}-${from}`)) totals.returnRoutes++;
      totals.sameRoute = Math.max(totals.sameRoute, count(seen.routes, [from, to].sort().join("-")));
    }

    totals.sameAirline = Math.max(totals.sameAirline, count(seen.airlines, flight.airline_name));
    totals.airlines = seen.airlines.size;
    count(seen.types, flight.aircraft_type);
    totals.aircraftTypes = seen.types.size;
    totals.sameAircraft = Math.max(totals.sameAircraft, count(seen.tails, flight.tail_number));
    if (flight.cabin_class === "business" || flight.cabin_class === "first") totals.premiumFlights++;
  }

  return { totals, add };
}

/** The oldest first. Flights without a date come last. */
export function inFlownOrder<T extends Pick<Flight, "flight_date" | "departure_time">>(flights: T[]): T[] {
  const when = (flight: T) => `${flight.flight_date ?? "9999-12-31"} ${flight.departure_time ?? ""}`;

  return [...flights].sort((a, b) => (when(a) < when(b) ? -1 : when(a) > when(b) ? 1 : 0));
}

/** Works out every badge from the flights, in the order they were flown. */
export function getAchievements(flights: AchievementFlight[], countries: Countries): Achievement[] {
  const { totals, add } = newTally(countries);
  const earned = new Map<string, AchievementFlight>();

  for (const flight of inFlownOrder(flights)) {
    add(flight);

    for (const { id, count, target } of definitions) {
      if (!earned.has(id) && totals[count] >= target) earned.set(id, flight);
    }
  }

  return definitions.map(({ count, ...definition }) => ({
    ...definition,
    progress: Math.min(totals[count], definition.target),
    unlocked: earned.has(definition.id),
    earnedOn: earned.get(definition.id)?.flight_date ?? null,
    earnedBy: earned.get(definition.id)?.id ?? null,
  }));
}

const rarities: Rarity[] = ["legendary", "epic", "rare", "common"];

/** The badges with these ids, the rarest first. Ids that are not known are left out. */
export function badgesById(ids: string[]) {
  return definitions
    .filter((item) => ids.includes(item.id))
    .sort((a, b) => rarities.indexOf(a.rarity) - rarities.indexOf(b.rarity));
}

/** Badges earned with the flights as they are now, but not with the flights as they were. */
export function newlyEarned(before: AchievementFlight[], after: AchievementFlight[], countries: Countries) {
  const had = new Set(
    getAchievements(before, countries)
      .filter((item) => item.unlocked)
      .map((item) => item.id)
  );

  return getAchievements(after, countries).filter((item) => item.unlocked && !had.has(item.id));
}

/** Earned badges, the newest first. */
export function latestEarned(achievements: Achievement[]) {
  return achievements
    .filter((item) => item.unlocked)
    .sort((a, b) => (b.earnedOn ?? "").localeCompare(a.earnedOn ?? ""));
}

/** Locked badges, the closest to being earned first. */
export function closestLocked(achievements: Achievement[]) {
  return achievements
    .filter((item) => !item.unlocked)
    .sort((a, b) => b.progress / b.target - a.progress / a.target);
}
