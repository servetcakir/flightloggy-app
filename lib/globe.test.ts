import assert from "node:assert/strict";
import { test } from "node:test";
import { globeProjection, globeView } from "./globe.ts";
import type { LatLon } from "./recap.ts";

const near = (actual: number, expected: number) => assert.ok(Math.abs(actual - expected) < 1e-6, `${actual}, not ${expected}`);

test("looks at the middle of the places", () => {
  const { center, reach } = globeView([
    [0, 170],
    [0, -170],
  ]);

  near(center[0], 0);
  near(Math.abs(center[1]), 180); // Across the date line, not at Africa.
  near(reach, (10 * Math.PI) / 180);
});

test("has a view without places and with places on opposite sides", () => {
  assert.equal(globeView([]).center.length, 2);
  assert.deepEqual(globeView([[0, 0], [0, 180]]).center, [0, 0]);
});

test("puts north up, east right and the far side out of sight", () => {
  const globe = globeProjection([0, 0]);

  assert.ok(globe.point([10, 0]).y < 0);
  assert.ok(globe.point([0, 10]).x > 0);
  assert.equal(globe.point([0, 0]).visible, true);
  assert.equal(globe.point([0, 180]).visible, false);
});

test("keeps the outline of land on the globe", () => {
  const globe = globeProjection([0, 0]);
  const ring: LatLon[] = [[0, 80], [10, 100], [0, 120]];

  assert.ok(globe.outline(ring)!.every(({ x, y }) => Math.hypot(x, y) <= 1.000001));
  assert.equal(globe.outline([[0, 170], [5, 175], [0, 180]]), null);
});

test("draws an arc from the first place to the second", () => {
  const globe = globeProjection([20, 0]);
  const from: LatLon = [41, 28];
  const to: LatLon = [32, -97];
  const arc = globe.arc(from, to);

  near(arc[0].x, globe.point(from).x);
  near(arc[arc.length - 1].y, globe.point(to).y);
  assert.deepEqual(globe.arc(from, from), []);
});
