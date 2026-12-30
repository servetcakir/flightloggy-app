import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { aircraftDrawing } from "./aircraft-drawing.ts";
import { aircraftSpecs } from "./data/aircraft-specs.ts";

const names = Object.keys(aircraftSpecs);
const drawn = names.filter((name) => aircraftDrawing(name));
const read = (src: string) => readFileSync(`public${src}`, "utf8");

test("draws every version of the twelve families", () => {
  const families = /^(Boeing (737|747|757|767|777|787)|Airbus (A220|A318|A319|A32\d|A33\d|A34\d|A35\d|A380))/;
  assert.deepEqual(drawn, names.filter((name) => families.test(name)));
  assert.equal(drawn.length, 54);
});

test("has no drawing for other aircraft", () => {
  for (const name of ["Embraer E190", "Boeing 717-200", "ATR 72-600", "", "constructor"]) {
    assert.equal(aircraftDrawing(name), null);
  }
});

test("has a whole file of the stated size for every drawing", () => {
  for (const name of drawn) {
    const { src, width, height } = aircraftDrawing(name)!;
    const svg = read(src);
    assert.ok(svg.includes(`viewBox="0 0 ${width} ${height}"`), name);
    assert.ok(svg.endsWith("</svg>"), name);
    assert.doesNotMatch(svg, /NaN|undefined|Infinity|<script|href=/, name);
  }
});

test("keeps no file that is never shown", () => {
  const shown = new Set(drawn.map((name) => aircraftDrawing(name)!.src.replace("/aircraft/", "")));
  assert.deepEqual(readdirSync("public/aircraft").sort(), [...shown].sort());
});

test("draws longer versions longer", () => {
  const width = (name: string) => aircraftDrawing(name)!.width;
  assert.ok(width("Airbus A319") < width("Airbus A320") && width("Airbus A320") < width("Airbus A321"));
  assert.ok(width("Boeing 737-100") < width("Boeing 737-200") && width("Boeing 737-200") < width("Boeing 737-500"));
  assert.ok(width("Airbus A220-100") < width("Airbus A220-300") && width("Boeing 757-200") < width("Boeing 757-300"));
  assert.ok(width("Boeing 767-200") < width("Boeing 767-300") && width("Boeing 767-300") < width("Boeing 767-400"));
  assert.ok(width("Boeing 787-8") < width("Boeing 787-9") && width("Boeing 787-9") < width("Boeing 787-10"));
});
