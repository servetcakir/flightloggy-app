import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  badgesById,
  closestLocked,
  getAchievements,
  latestEarned,
  newlyEarned,
  type AchievementFlight,
  type AchievementId,
} from "./achievements.ts";

const countries = { IST: "TR", ESB: "TR", DFW: "US", LHR: "GB" };

function flight(changes: Partial<AchievementFlight> = {}): AchievementFlight {
  return {
    flight_date: "2026-03-10",
    airline_name: "Turkish Airlines",
    departure_airport: "IST",
    arrival_airport: "ESB",
    departure_time: "12:00:00",
    duration_minutes: 70,
    distance_miles: 227,
    aircraft_type: "Airbus A321",
    cabin_class: null,
    tail_number: null,
    ...changes,
  };
}

const many = (count: number, changes: (i: number) => Partial<AchievementFlight> = () => ({})) =>
  Array.from({ length: count }, (_, i) => flight(changes(i)));
const find = (flights: AchievementFlight[], id: AchievementId) =>
  getAchievements(flights, countries).find((item) => item.id === id)!;
const has = (flights: AchievementFlight[], id: AchievementId) => find(flights, id).unlocked;

test("every badge has its own id and title, and none is earned without a flight", () => {
  const badges = getAchievements([], {});

  assert.equal(badges.length, 30);
  assert.equal(new Set(badges.map((item) => item.id)).size, 30);
  assert.equal(new Set(badges.map((item) => item.title)).size, 30);
  assert.ok(badges.every((item) => !item.unlocked && item.progress === 0 && item.earnedOn === null));
});

test("a harder badge that counts the same thing is never the more common one", () => {
  const order = ["common", "rare", "epic", "legendary"];
  const rank = (id: AchievementId) => order.indexOf(find([], id).rarity);

  assert.ok(rank("around-the-world") < rank("long-hauler"));
  assert.ok(rank("long-hauler") < rank("to-the-moon"));
  assert.ok(rank("border-hopper") < rank("world-explorer"));
});

test("remembers the date of the flight that earned a badge, in any order", () => {
  const flights = many(12, (i) => ({ flight_date: `2026-01-${String(i + 1).padStart(2, "0")}` })).reverse();

  assert.equal(find(flights, "first-flight").earnedOn, "2026-01-01");
  assert.equal(find(flights, "explorer").earnedOn, "2026-01-10");
  assert.deepEqual([find(flights, "aviator").earnedOn, find(flights, "aviator").progress], [null, 12]);
});

test("night and morning flights go by the time of departure", () => {
  const at = (departure_time: string | null) => [flight({ departure_time })];

  assert.deepEqual(["21:59", "22:00", "00:10", "04:59", "05:00"].map((time) => has(at(time), "red-eye")), [false, true, true, true, false]);
  assert.deepEqual(["04:59", "05:00", "06:59", "07:00"].map((time) => has(at(time), "early-bird")), [false, true, true, false]);
  assert.ok(!has(at(null), "red-eye"));
});

test("counts routes in both directions", () => {
  const back = { departure_airport: "ESB", arrival_airport: "IST" };

  assert.ok(!has(many(4), "there-and-back"));
  assert.ok(has([flight(), flight(back)], "there-and-back"));
  assert.ok(has(many(5, (i) => (i % 2 ? back : {})), "second-home"));
  assert.ok(!has(many(4, (i) => (i % 2 ? back : {})), "second-home"));
});

test("a border needs two known countries", () => {
  assert.ok(!has([flight()], "first-border"));
  assert.ok(!has([flight({ arrival_airport: "XXX" })], "first-border"));
  assert.ok(has([flight({ arrival_airport: "DFW" })], "first-border"));
});

test("distance and time", () => {
  assert.ok(has([flight({ distance_miles: 200 })], "short-hop"));
  assert.ok(!has([flight({ distance_miles: null })], "short-hop"));
  assert.ok(has([flight({ distance_miles: 7500 })], "ultra-long-haul"));
  assert.ok(!has(many(10, () => ({ distance_miles: 2999 })), "going-long"));
  assert.equal(find([flight({ duration_minutes: 1439 })], "day-in-the-air").progress, 23);
  assert.ok(has([flight({ duration_minutes: 1440 })], "day-in-the-air"));
});

test("days and months", () => {
  const monthly = (count: number) =>
    many(count, (i) => ({ flight_date: `${2015 + i}-${String(i + 1).padStart(2, "0")}-01` }));

  assert.ok(has(many(3), "connecting"));
  assert.ok(!has(monthly(11), "all-year-round"));
  assert.ok(has(monthly(12), "all-year-round"));
});

test("aircraft and cabins", () => {
  assert.ok(!has(many(2), "old-friend"));
  assert.ok(has(many(2, () => ({ tail_number: "TC-JRO" })), "old-friend"));
  assert.ok(!has([flight({ cabin_class: "premium_economy" })], "turning-left"));
  assert.ok(has([flight({ cabin_class: "first" })], "turning-left"));
});

test("only badges that were not earned before are new", () => {
  const before = many(9);
  const ids = (after: AchievementFlight[]) => newlyEarned(before, after, countries).map((item) => item.id);

  assert.deepEqual(ids([...before, flight()]), ["explorer", "loyal-flyer"]);
  assert.deepEqual(ids(before), []);
  assert.deepEqual(ids(before.slice(1)), []);
});

test("sorts earned badges by date and locked badges by progress", () => {
  const badges = getAchievements(many(10, (i) => ({ flight_date: `2026-01-${10 + i}` })), countries);

  assert.equal(latestEarned(badges)[0].id, "explorer");
  assert.equal(closestLocked(badges)[0].id, "day-in-the-air");
  assert.equal(latestEarned(badges).length + closestLocked(badges).length, 30);
});

test("the database gives public profiles the same badges, with the same targets", () => {
  const sql = readFileSync(new URL("../supabase/public-profiles.sql", import.meta.url), "utf8");
  const rows = Array.from(sql.matchAll(/^ +\('([a-z-]+)', t\.[a-z_]+, (\d+)\),?$/gm), ([, id, target]) => [id, Number(target)]);

  assert.deepEqual(rows, getAchievements([], {}).map((item) => [item.id, item.target]));
});

test("lists badges by id, the rarest first", () => {
  assert.deepEqual(
    badgesById(["first-flight", "legend", "unknown", "aviator"]).map((item) => item.id),
    ["legend", "aviator", "first-flight"]
  );
});
