"use client";

import { BoardingPass } from "@/components/boarding-pass";
import { aircraftDrawing } from "@/lib/aircraft-drawing";
import type { Airport } from "@/lib/supabase/flights";
import type { Flight } from "@/lib/types/flight";

// A made-up flight, only to show what a saved one looks like.
const flight: Flight = {
  id: "sample",
  flight_number: "TK195",
  flight_date: "2022-08-22",
  airline_name: "Turkish Airlines",
  departure_airport: "IST",
  arrival_airport: "DFW",
  departure_time: "13:50",
  arrival_time: "19:05",
  duration_minutes: 795,
  distance_miles: 5978,
  aircraft_type: "Boeing 787-9",
  notes: null,
  seat: "31A",
  cabin_class: "economy",
  tail_number: null,
};
const airports: Airport[] = [
  ["IST", "Istanbul Airport", "Europe/Istanbul"],
  ["DFW", "Dallas Fort Worth International Airport", "America/Chicago"],
].map(([iata_code, airport_name, timezone]) => ({
  iata_code,
  airport_name,
  timezone,
  city: null,
  country: null,
  latitude: 0,
  longitude: 0,
}));

/** A picture made of real parts: inert, so its links are not part of the page. */
export function AuthScene() {
  return (
    <div aria-hidden inert className="duration-700 motion-safe:animate-in motion-safe:fade-in">
      <img {...aircraftDrawing("Boeing 787-9")!} alt="" className="mb-10 h-auto w-full" />
      <BoardingPass flight={flight} airports={airports} />
    </div>
  );
}
