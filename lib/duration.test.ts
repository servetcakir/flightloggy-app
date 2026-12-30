import assert from "node:assert/strict";
import { test } from "node:test";
import { arrivalDayOffset, calculateDurationMinutes as duration } from "./duration.ts";

const dallas = "America/Chicago";
const istanbul = "Europe/Istanbul";
const tokyo = "Asia/Tokyo";
const losAngeles = "America/Los_Angeles";

test("counts a flight inside one time zone", () => {
  assert.equal(duration("2026-06-15", "09:00", "10:30", dallas, dallas), 90);
});

test("accepts times with seconds, as the database returns them", () => {
  assert.equal(duration("2026-06-15", "09:00:00", "10:30:00", dallas, dallas), 90);
});

test("counts an overnight flight across time zones", () => {
  // 20:00 in Dallas is 04:00 the next day in Istanbul.
  assert.equal(duration("2026-06-15", "20:00", "15:30", dallas, istanbul), 690);
});

test("counts a flight that lands before its local departure time", () => {
  assert.equal(duration("2026-06-15", "17:00", "11:00", tokyo, losAngeles), 600);
});

test("follows daylight saving time", () => {
  assert.equal(duration("2026-01-15", "20:00", "15:30", dallas, istanbul), 630);
});

test("returns null when a time zone or time is missing", () => {
  assert.equal(duration("2026-06-15", "09:00", "10:30", null, dallas), null);
  assert.equal(duration("2026-06-15", "", "10:30", dallas, dallas), null);
});

test("tells on which day a flight lands", () => {
  assert.equal(arrivalDayOffset("2026-12-08", "20:20:00", 720, dallas, istanbul), 1);
  assert.equal(arrivalDayOffset("2026-06-15", "09:00", 90, dallas, dallas), 0);
  // Over the date line, back to the day before.
  assert.equal(arrivalDayOffset("2026-06-15", "00:30", 600, tokyo, losAngeles), -1);
  assert.equal(arrivalDayOffset("2026-06-15", "09:00", null, dallas, dallas), 0);
  assert.equal(arrivalDayOffset("2026-06-15", "09:00", 90, null, dallas), 0);
});
