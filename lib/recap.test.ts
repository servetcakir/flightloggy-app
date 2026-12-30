import assert from "node:assert/strict";
import { test } from "node:test";
import { recapFavorite, recapText, yearRecap } from "./recap.ts";
import type { Flight } from "./types/flight.ts";

const airports = [
  { iata_code: "IST", country: "TR", latitude: 41.3, longitude: 28.7 },
  { iata_code: "DFW", country: "US", latitude: 32.9, longitude: -97 },
  { iata_code: "ESB", country: "TR", latitude: 40.1, longitude: 33 },
];

let id = 0;
const flight = (values: Partial<Flight>): Flight => ({
  id: String(id++),
  flight_number: null,
  flight_date: "2026-05-01",
  airline_name: null,
  departure_airport: null,
  arrival_airport: null,
  departure_time: null,
  arrival_time: null,
  duration_minutes: null,
  distance_miles: null,
  aircraft_type: null,
  notes: null,
  seat: null,
  cabin_class: null,
  tail_number: null,
  ...values,
});

const long = { distance_miles: 5978, duration_minutes: 780, aircraft_type: "Boeing 787-9" };
const flights = [
  flight({ departure_airport: "IST", arrival_airport: "DFW", airline_name: "THY", ...long }),
  flight({ departure_airport: "DFW", arrival_airport: "IST", airline_name: "Turkish Airlines", ...long }),
  flight({ departure_airport: "IST", arrival_airport: "ESB", distance_miles: 220, duration_minutes: 65 }),
  flight({ departure_airport: "IST", arrival_airport: "ESB", distance_miles: 220, flight_date: "2025-12-31" }),
];

test("adds up one year and leaves out the others", () => {
  assert.equal(
    recapText(yearRecap(flights, airports, "2026")),
    "2026 in flight: 3 flights, 12,176 miles, 2 countries, 27 hours in the air. " +
      "Longest flight: IST to DFW, 5,978 miles. Most flown aircraft: Boeing 787-9, 2 flights."
  );
});

test("draws one line for both directions and marks the longest", () => {
  const { routes } = yearRecap(flights, airports, "2026");

  assert.deepEqual(
    routes.map(({ count, longest }) => ({ count, longest })),
    [
      { count: 2, longest: true },
      { count: 1, longest: false },
    ]
  );
});

test("leaves out what is not known", () => {
  const bare = yearRecap([flight({ airline_name: "THY", departure_airport: "XXX" })], airports, "2026");

  assert.deepEqual(bare.totals.map(({ label }) => label), ["flight"]);
  assert.equal(bare.longest, null);
  assert.deepEqual(bare.routes, []);
  assert.deepEqual(recapFavorite(bare), { title: "Most flown airline", name: "Turkish Airlines", detail: "1 flight" });
  assert.equal(recapText(yearRecap([flight({})], airports, "2026")), "2026 in flight: 1 flight.");
});
