// Makes public/world-small.json, the lighter land shapes of the small maps, from
// public/world.json. Run it again when that file changes: node scripts/make-small-world.js
const fs = require("fs");
const path = require("path");

const STEP = 0.2; // Degrees. Less than a pixel on a map as wide as the page.
const folder = path.join(__dirname, "..", "public");
const world = JSON.parse(fs.readFileSync(path.join(folder, "world.json"), "utf8"));

// Every point moves to the same grid, so countries that share a border keep sharing it.
const snap = (value) => Number((Math.round(value / STEP) * STEP).toFixed(1));

function simplify(ring) {
  const points = [];

  for (const point of ring) {
    const [x, y] = point.map(snap);
    const last = points[points.length - 1];
    const before = points[points.length - 2];

    if (last && last[0] === x && last[1] === y) continue;
    // A point halfway along a straight line adds nothing.
    if (
      before &&
      Math.abs((last[0] - before[0]) * (y - last[1]) - (last[1] - before[1]) * (x - last[0])) < 1e-9 &&
      (last[0] - before[0]) * (x - last[0]) + (last[1] - before[1]) * (y - last[1]) > 0
    ) {
      points.pop();
    }
    points.push([x, y]);
  }
  return points;
}

const coordinates = world.coordinates
  .map((polygon) => polygon.map(simplify).filter((ring) => ring.length >= 4))
  .filter((polygon) => polygon.length > 0);

fs.writeFileSync(path.join(folder, "world-small.json"), JSON.stringify({ type: "MultiPolygon", coordinates }));
