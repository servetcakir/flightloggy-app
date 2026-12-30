import assert from "node:assert/strict";
import { test } from "node:test";
import { drawAircraft } from "./aircraft-drawing.ts";
import { aircraftSpecs } from "./data/aircraft-specs.ts";

const names = Object.keys(aircraftSpecs);
const drawn = names.filter((name) => drawAircraft(name));

test("draws every version of the nine families", () => {
  const families = /^(Boeing (737|747|777|787)|Airbus (A318|A319|A32\d|A33\d|A34\d|A35\d|A380))/;
  assert.deepEqual(drawn, names.filter((name) => families.test(name)));
  assert.equal(drawn.length, 47);
});

test("has no drawing for other aircraft", () => {
  for (const name of ["Embraer E190", "Boeing 757-200", "ATR 72-600", "", "constructor"]) {
    assert.equal(drawAircraft(name), null);
  }
});

test("keeps every drawing whole and inside its frame", () => {
  for (const name of drawn) {
    const { width, height, parts } = drawAircraft(name)!;
    for (const { d } of parts) {
      assert.doesNotMatch(d, /NaN|undefined|Infinity/, name);
      const numbers = d.match(/-?\d+(\.\d+)?/g)!.map(Number);
      numbers.forEach((value, i) => {
        const limit = i % 2 ? height : width;
        assert.ok(value >= -1 && value <= limit + 1, `${name}: ${value} is outside ${limit}`);
      });
    }
  }
});

test("draws longer versions longer", () => {
  const width = (name: string) => drawAircraft(name)!.width;
  assert.ok(width("Airbus A319") < width("Airbus A320") && width("Airbus A320") < width("Airbus A321"));
  assert.ok(width("Boeing 787-8") < width("Boeing 787-9") && width("Boeing 787-9") < width("Boeing 787-10"));
  assert.equal(width("Boeing 787-9"), 636.1);
});
