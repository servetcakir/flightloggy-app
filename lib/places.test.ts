import assert from "node:assert/strict";
import { test } from "node:test";
import {
  airlineHref,
  countValues,
  countryName,
  longestFlight,
  share,
  decodeParam,
  flightsAtAirport,
  flightsWithAirline,
  routeKey,
  summarize,
} from "./places.ts";

const route = (departure_airport: string | null, arrival_airport: string | null) => ({
  departure_airport,
  arrival_airport,
});

test("finds flights that start or end at an airport, each once", () => {
  const flights = [route("IST", "DFW"), route("DFW", "IST"), route("DFW", "DFW"), route("LHR", null)];

  assert.deepEqual(flightsAtAirport(flights, "DFW"), flights.slice(0, 3));
  assert.deepEqual(flightsAtAirport(flights, "XXX"), []);
});

test("one airline can be saved under several names", () => {
  const flights = ["Turkish Airlines", "turkish airlines ", "Pegasus Airlines", "My Own Air", null].map(
    (airline_name) => ({ airline_name })
  );

  assert.equal(flightsWithAirline(flights, "Turkish Airlines").length, 2);
  assert.equal(flightsWithAirline(flights, "MY OWN AIR").length, 1);
  assert.equal(flightsWithAirline(flights, "Unknown").length, 0);
});

test("adds up flights and leaves out missing values", () => {
  const flight = (flight_date: string | null, distance_miles: number | null, duration_minutes: number | null) => ({
    flight_date,
    distance_miles,
    duration_minutes,
  });

  assert.deepEqual(
    summarize([flight("2026-03-01", 100, 60), flight(null, null, null), flight("2024-05-09", 50, 30)]),
    { miles: 150, minutes: 90, first: "2024-05-09", latest: "2026-03-01" }
  );
  assert.deepEqual(summarize([]), { miles: 0, minutes: 0, first: null, latest: null });
});

test("counts values, the most common first and then by name", () => {
  assert.deepEqual(countValues(["b", null, "a", "c", "c", ""]), [
    { name: "c", count: 2 },
    { name: "a", count: 1 },
    { name: "b", count: 1 },
  ]);
});

test("a route is the same in both directions", () => {
  assert.equal(routeKey(route("IST", "DFW")), routeKey(route("DFW", "IST")));
  assert.equal(routeKey(route("IST", null)), null);
});

test("airline names survive the address, whatever they hold", () => {
  for (const name of ["Türk Hava/Yolları 100%", "A & B?", "#1 Air"]) {
    assert.equal(decodeParam(airlineHref(name).replace("/airlines/", "")), name);
  }
  assert.equal(decodeParam("100%"), "100%");
});

test("writes country codes as names", () => {
  assert.equal(countryName("US"), "United States");
  assert.equal(countryName("Germany"), "Germany");
  assert.equal(countryName(null), null);
});

test("finds the longest flight, and none when no distance is saved", () => {
  assert.equal(longestFlight([{ distance_miles: 5 }, { distance_miles: null }, { distance_miles: 9 }])?.distance_miles, 9);
  assert.equal(longestFlight([{ distance_miles: null }]), null);
  assert.equal(longestFlight([]), null);
});

test("never rounds a part to nothing or to everything", () => {
  assert.deepEqual([share(1, 1200), share(1199, 1200), share(5, 5), share(1, 3), share(0, 3), share(0, 0)], [
    "under 1%",
    "99%",
    "100%",
    "33%",
    "0%",
    "0%",
  ]);
});
