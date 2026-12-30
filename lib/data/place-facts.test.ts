import assert from "node:assert/strict";
import { test } from "node:test";
import { canonicalAirline } from "../places.ts";
import { airlineFacts, airportFacts } from "./place-facts.ts";

test("every airline fact uses the name the pages look up", () => {
  for (const name of Object.keys(airlineFacts)) assert.equal(canonicalAirline(name), name);
});

test("every airport fact has an airport code", () => {
  for (const code of Object.keys(airportFacts)) assert.match(code, /^[A-Z]{3}$/);
});
