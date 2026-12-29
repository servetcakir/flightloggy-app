import assert from "node:assert/strict";
import { test } from "node:test";
import { createActivityClock, INACTIVITY_LIMIT } from "./inactivity.ts";

function setup() {
  const values = new Map<string, string>();
  const store = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
  };
  const time = { now: 1_000_000_000 };

  return { store, time, tab: () => createActivityClock(store, () => time.now) };
}

test("expires after the limit, and not before", () => {
  const { time, tab } = setup();
  const clock = tab();
  clock.record();

  time.now += INACTIVITY_LIMIT - 1;
  assert.equal(clock.isExpired(), false);
  time.now += 1;
  assert.equal(clock.isExpired(), true);
});

test("activity in one tab keeps the other tabs signed in", () => {
  const { time, tab } = setup();
  const background = tab();
  const active = tab();
  background.record();

  time.now += INACTIVITY_LIMIT - 1000;
  active.record();
  time.now += 2000;
  assert.equal(background.isExpired(), false);

  time.now += INACTIVITY_LIMIT;
  assert.equal(background.isExpired(), true);
});

test("still works when storage is blocked", () => {
  const blocked = () => {
    throw new Error("blocked");
  };
  let now = 1000;
  const clock = createActivityClock({ getItem: blocked, setItem: blocked }, () => now);
  clock.record();

  assert.equal(clock.isExpired(), false);
  now += INACTIVITY_LIMIT;
  assert.equal(clock.isExpired(), true);
});

test("ignores a saved time that is in the future", () => {
  const { store, time, tab } = setup();
  const clock = tab();
  store.setItem("flightloggy-last-activity", String(time.now + 10 * INACTIVITY_LIMIT));

  time.now += INACTIVITY_LIMIT;
  assert.equal(clock.isExpired(), true);
});
