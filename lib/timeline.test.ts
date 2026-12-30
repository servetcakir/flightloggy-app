import assert from "node:assert/strict";
import { test } from "node:test";
import { buildTimeline } from "./timeline.ts";
import type { Flight } from "./types/flight.ts";

const countries = { IST: "TR", ESB: "TR", DFW: "US", LHR: "GB" };

const flight = (id: string, flight_date: string | null, from: string, to: string): Flight => ({
  id,
  flight_number: "TK1",
  flight_date,
  airline_name: "Turkish Airlines",
  departure_airport: from,
  arrival_airport: to,
  departure_time: "12:00:00",
  arrival_time: "13:00:00",
  duration_minutes: 60,
  distance_miles: 500,
  aircraft_type: null,
  notes: null,
  seat: null,
  cabin_class: null,
  tail_number: null,
});

test("groups flights by year, the newest first, and undated flights at the top", () => {
  const years = buildTimeline(
    [flight("a", "2025-05-01", "IST", "ESB"), flight("x", null, "IST", "ESB"), flight("b", "2026-01-01", "ESB", "IST"), flight("c", "2026-02-01", "IST", "ESB")],
    countries
  );

  assert.deepEqual(years.map((item) => [item.year, item.entries.map((entry) => entry.flight.id)]), [
    [null, ["x"]],
    ["2026", ["c", "b"]],
    ["2025", ["a"]],
  ]);
});

test("marks the first flight, new countries once, and earned badges on their flight", () => {
  const entries = buildTimeline(
    [flight("c", "2026-03-01", "DFW", "LHR"), flight("a", "2026-01-01", "IST", "ESB"), flight("b", "2026-02-01", "IST", "DFW")],
    countries
  )[0].entries.reverse();

  assert.deepEqual(entries.map((entry) => entry.isFirst), [true, false, false]);
  assert.deepEqual(entries.map((entry) => entry.newCountries), [[], ["US"], ["GB"]]);
  assert.deepEqual(entries.map((entry) => entry.badges.map((item) => item.id)), [["first-flight"], ["first-border"], []]);
});

test("the first flight can reach a new country, and no flights give no years", () => {
  assert.deepEqual(buildTimeline([flight("a", "2026-01-01", "IST", "DFW")], countries)[0].entries[0].newCountries, ["US"]);
  assert.deepEqual(buildTimeline([], {}), []);
});
