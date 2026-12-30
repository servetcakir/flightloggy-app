import type { Countries } from "@/lib/achievements";
import type { createClient } from "@/lib/supabase/client";
import type { Flight } from "@/lib/types/flight";

type Client = ReturnType<typeof createClient>;

export type Airport = {
  iata_code: string;
  airport_name: string;
  city: string | null;
  country: string | null;
  latitude: number;
  longitude: number;
  timezone: string | null;
};

const PAGE_SIZE = 1000; // The most rows Supabase returns for one request.
const CODES_AT_ONCE = 200; // Keeps the address of the request short enough.

/** All flights of one person, the newest first. */
export async function loadFlights(supabase: Client, userId: string): Promise<Flight[]> {
  const flights: Flight[] = [];

  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from("flights")
      .select("*")
      .eq("user_id", userId)
      .order("flight_date", { ascending: false })
      .order("id")
      .range(from, from + PAGE_SIZE - 1);

    if (error) throw new Error(error.message);
    flights.push(...data);
    if (data.length < PAGE_SIZE) return flights;
  }
}

/** The airports these flights use. Codes that are not known are left out. */
export async function loadAirports(
  supabase: Client,
  flights: Pick<Flight, "departure_airport" | "arrival_airport">[]
): Promise<Airport[]> {
  const codes = Array.from(
    new Set(flights.flatMap((flight) => [flight.departure_airport, flight.arrival_airport]))
  ).filter((code) => /^[A-Z0-9]{3}$/.test(code ?? ""));
  const airports: Airport[] = [];

  for (let i = 0; i < codes.length; i += CODES_AT_ONCE) {
    const { data, error } = await supabase
      .from("airports")
      .select("*")
      .in("iata_code", codes.slice(i, i + CODES_AT_ONCE));

    if (error) throw new Error(error.message);
    airports.push(...data);
  }

  return airports;
}

export function countriesByAirport(airports: Airport[]): Countries {
  return Object.fromEntries(airports.map((airport) => [airport.iata_code, airport.country]));
}
