import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { dateToDateString } from "./date.ts";

const originalZone = process.env.TZ;

afterEach(() => {
  if (originalZone === undefined) delete process.env.TZ;
  else process.env.TZ = originalZone;
});

for (const zone of ["Europe/Istanbul", "Asia/Tokyo", "Pacific/Auckland", "America/Chicago", "UTC"]) {
  test(`keeps the picked day in ${zone}`, () => {
    process.env.TZ = zone;

    // The calendar gives midnight on the first pick and noon on the next one.
    assert.equal(dateToDateString(new Date(2026, 11, 15, 0, 0)), "2026-12-15");
    assert.equal(dateToDateString(new Date(2026, 11, 15, 12, 0)), "2026-12-15");
    assert.equal(dateToDateString(new Date(2026, 0, 1, 0, 0)), "2026-01-01");
  });
}

test("returns an empty string without a date", () => {
  assert.equal(dateToDateString(null), "");
});
