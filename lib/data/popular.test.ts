import assert from "node:assert/strict";
import { test } from "node:test";
import { aircraftTypes } from "./aircraft-types.ts";
import { airlines } from "./airlines.ts";
import { popularAircraft, popularAirlines, popularFirst } from "./popular.ts";

const airlineNames = airlines.map((airline) => airline.name);

for (const [label, popular, all] of [
  ["airlines", popularAirlines, airlineNames],
  ["aircraft", popularAircraft, aircraftTypes],
] as const) {
  test(`popular ${label} fill the 30 places, exist and appear once`, () => {
    assert.equal(popular.length, 30);
    assert.equal(new Set(popular).size, 30);
    assert.deepEqual(popular.filter((name) => !all.includes(name)), []);
  });

  test(`ordering ${label} loses and repeats nothing`, () => {
    const ordered = popularFirst([...all], [...popular]);

    assert.deepEqual(ordered.slice(0, 30), popular);
    assert.deepEqual([...ordered].sort(), [...all].sort());
  });
}
