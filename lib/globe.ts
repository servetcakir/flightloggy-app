import type { LatLon } from "./recap.ts";

type Vector = [number, number, number];
/** Right and down from the middle of the globe, in globe radii. In front when `visible`. */
export type GlobePoint = { x: number; y: number; visible: boolean };

const RADIANS = Math.PI / 180;

function toVector([latitude, longitude]: LatLon): Vector {
  const ring = Math.cos(latitude * RADIANS);

  return [ring * Math.cos(longitude * RADIANS), ring * Math.sin(longitude * RADIANS), Math.sin(latitude * RADIANS)];
}

const dot = (a: Vector, b: Vector) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const angleBetween = (a: Vector, b: Vector) => Math.acos(Math.min(1, Math.max(-1, dot(a, b))));

/** Where to look from, so that these places face the viewer, and how far the outermost one is, in radians. */
export function globeView(places: LatLon[]): { center: LatLon; reach: number } {
  const vectors = places.map(toVector);
  const sum = vectors.reduce<Vector>((total, v) => [total[0] + v[0], total[1] + v[1], total[2] + v[2]], [0, 0, 0]);
  const length = Math.hypot(...sum);

  // Places all around the globe have no middle.
  if (length < 0.01) return { center: places[0] ?? [30, 10], reach: Math.PI / 2 };

  const middle: Vector = [sum[0] / length, sum[1] / length, sum[2] / length];
  return {
    center: [Math.asin(middle[2]) / RADIANS, Math.atan2(middle[1], middle[0]) / RADIANS],
    reach: Math.max(...vectors.map((vector) => angleBetween(middle, vector))),
  };
}

/** Places points on a globe seen from far above `center`. */
export function globeProjection(center: LatLon) {
  const front = toVector(center);
  const right: Vector = [-Math.sin(center[1] * RADIANS), Math.cos(center[1] * RADIANS), 0];
  const up: Vector = [
    front[1] * right[2] - front[2] * right[1],
    front[2] * right[0] - front[0] * right[2],
    front[0] * right[1] - front[1] * right[0],
  ];

  function place(vector: Vector): GlobePoint {
    const x = dot(vector, right);
    const y = -dot(vector, up);

    // Something high above the ground shows past the edge even when it is behind the globe.
    return { x, y, visible: dot(vector, front) >= 0 || Math.hypot(x, y) > 1 };
  }

  return {
    point: (position: LatLon) => place(toVector(position)),

    /** The outline of land. The part behind the globe follows its edge. Null when all of it is behind. */
    outline(ring: LatLon[]) {
      const points = ring.map((item) => place(toVector(item)));
      if (!points.some(({ visible }) => visible)) return null;

      return points.map((item) => {
        if (item.visible) return item;
        const length = Math.hypot(item.x, item.y) || 1;
        return { ...item, x: item.x / length, y: item.y / length };
      });
    },

    /** The shortest way between two places, rising above the ground like a flight. */
    arc(from: LatLon, to: LatLon, steps = 72) {
      const a = toVector(from);
      const b = toVector(to);
      const angle = angleBetween(a, b);
      const sine = Math.sin(angle);
      if (sine < 1e-6) return [];

      return Array.from({ length: steps + 1 }, (_, i) => {
        const t = i / steps;
        const height = 1 + 0.07 * angle * Math.sin(Math.PI * t);
        const fromA = (Math.sin((1 - t) * angle) / sine) * height;
        const fromB = (Math.sin(t * angle) / sine) * height;

        return place([a[0] * fromA + b[0] * fromB, a[1] * fromA + b[1] * fromB, a[2] * fromA + b[2] * fromB]);
      });
    },
  };
}
