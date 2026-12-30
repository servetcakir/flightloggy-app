import assert from "node:assert/strict";
import { test } from "node:test";
import { getAchievements } from "../achievements.ts";
import { sampleCountries, sampleFlights, sampleRoutes } from "./sample-flights.ts";

test("the sample traveler has full rows and most badges", () => {
  assert.equal(sampleFlights.length, 122);
  for (const flight of sampleFlights) {
    assert.ok(flight.distance_miles > 0 && flight.duration_minutes > 0, JSON.stringify(flight));
    assert.ok(sampleCountries[flight.departure_airport] && sampleCountries[flight.arrival_airport]);
  }
  assert.equal(new Set(sampleRoutes.map((route) => route.id)).size, sampleRoutes.length);

  const locked = getAchievements(sampleFlights, sampleCountries).filter((item) => !item.unlocked);
  assert.deepEqual(locked.map((item) => item.id), ["legend", "global-citizen"]);
});
