import assert from "node:assert/strict";
import { test } from "node:test";
import { byMonth, byYear, flightYears, niceMaximum } from "./periods.ts";

const flight = (flight_date: string | null, distance_miles: number | null = 100) => ({ flight_date, distance_miles });
const flights = [flight("2026-12-31"), flight("2023-01-01", null), flight("2026-01-01", 50), flight(null)];

test("lists the years with flights, the newest first", () => {
  assert.deepEqual(flightYears(flights), ["2026", "2023"]);
  assert.deepEqual(flightYears([]), []);
});

test("keeps years without a flight, so gaps show", () => {
  assert.deepEqual(byYear(flights).map((item) => [item.key, item.flights, item.miles]), [
    ["2023", 1, 0],
    ["2024", 0, 0],
    ["2025", 0, 0],
    ["2026", 2, 150],
  ]);
  assert.deepEqual(byYear([flight(null)]), []);
});

test("splits one year into its twelve months", () => {
  const months = byMonth(flights, "2026");

  assert.equal(months.length, 12);
  assert.deepEqual([months[0].flights, months[0].miles, months[0].name], [1, 50, "January 2026"]);
  assert.equal(months[11].flights, 1);
  assert.equal(months.reduce((sum, item) => sum + item.flights, 0), 2);
});

test("rounds the top of a chart up to an even number", () => {
  assert.deepEqual([0, 3, 5, 9, 11, 37, 6260, 70000].map(niceMaximum), [4, 4, 6, 10, 20, 40, 8000, 80000]);
  for (let value = 1; value < 3000; value++) {
    const top = niceMaximum(value);
    assert.ok(top >= value && top % 2 === 0, `${value} gives ${top}`);
  }
});
