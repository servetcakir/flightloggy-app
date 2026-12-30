import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { airportCounts, mergeCounts, usernameProblem, yearPeriods } from "./public-profile.ts";

test("accepts plain usernames and refuses the rest", () => {
  for (const name of ["ada", "ada-2", "a1b", "a".repeat(30)]) assert.equal(usernameProblem(name), null, name);
  for (const name of ["", "ab", "a".repeat(31), "Ada", "a b", "-ada", "ada-", "a--b", "a_b", "аda", "ada\n", "admin"]) {
    assert.ok(usernameProblem(name), JSON.stringify(name));
  }
});

test("reserves the same usernames as the database", () => {
  const sql = readFileSync(new URL("../supabase/public-profiles.sql", import.meta.url), "utf8");
  const names = sql.match(/username not in \(([^)]*)\)/)![1].match(/[a-z]+/g)!;

  assert.ok(names.length > 5);
  for (const name of names) assert.equal(usernameProblem(name), "This username is not available.", name);
});

test("adds up names that mean the same", () => {
  const counts = [{ name: "KLM", count: 3 }, { name: "THY", count: 2 }, { name: "Turkish Airlines", count: 2 }];

  assert.deepEqual(mergeCounts(counts, (name) => (name === "THY" ? "Turkish Airlines" : name)), [
    { name: "Turkish Airlines", count: 4 },
    { name: "KLM", count: 3 },
  ]);
});

test("counts airports on both ends, and a round trip to the same airport once", () => {
  assert.deepEqual(airportCounts([{ from: "DFW", to: "IST", count: 2 }, { from: "DFW", to: "DFW", count: 1 }]), [
    { name: "DFW", count: 3 },
    { name: "IST", count: 2 },
  ]);
});

test("keeps years without a flight", () => {
  const years = [{ year: 2024, flights: 2, miles: 10 }, { year: 2026, flights: 1, miles: 5 }];

  assert.deepEqual(yearPeriods(years).map((item) => [item.key, item.flights]), [["2024", 2], ["2025", 0], ["2026", 1]]);
  assert.deepEqual(yearPeriods([]), []);
});
