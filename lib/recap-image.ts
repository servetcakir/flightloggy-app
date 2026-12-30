import type { MultiPolygon } from "geojson";
import { aircraftDrawing } from "@/lib/aircraft-drawing";
import { globeProjection, globeView, type GlobePoint } from "@/lib/globe";
import { recapFavorite, type LatLon, type Recap } from "@/lib/recap";

export const RECAP_WIDTH = 1080;
export const RECAP_HEIGHT = 1350;

const EDGE = 72;
const GLOBE = { x: 540, y: 545, radius: 392 };
const MAX_ZOOM = 5;

const colors = {
  night: "#050b1a",
  sea: "#0b2244",
  land: "#2b5a8f",
  coast: "#4a80b8",
  route: "#7dd3fc",
  longest: "#fbbf24",
  text: "#ffffff",
  quiet: "#a9bdd6",
};

/** The drawing of the aircraft type, or null when there is none or it cannot be loaded. */
async function loadAircraft(name: string | undefined) {
  const drawing = name ? aircraftDrawing(name) : null;
  if (!drawing) return null;

  try {
    const response = await fetch(drawing.src);
    if (!response.ok) return null;

    // Firefox draws an SVG on a canvas only when the file itself says how large it is.
    const svg = (await response.text()).replace("<svg ", `<svg width="${drawing.width}" height="${drawing.height}" `);
    const image = new Image();
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    await image.decode();
    return { ...drawing, image };
  } catch {
    return null;
  }
}

async function loadLand(): Promise<MultiPolygon | null> {
  try {
    const response = await fetch("/world-small.json");
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}

function drawGlobe(context: CanvasRenderingContext2D, recap: Recap, land: MultiPolygon | null) {
  const { center, reach } = globeView(recap.routes.flatMap(({ from, to }) => [from, to]));
  const globe = globeProjection(center);
  // A year of short flights gets a closer look, and the globe grows past the edges of the picture.
  const zoom = Math.min(MAX_ZOOM, Math.max(1, 0.8 / Math.sin(Math.min(reach, Math.PI / 2))));
  const radius = GLOBE.radius * zoom;
  const at = ({ x, y }: { x: number; y: number }): [number, number] => [GLOBE.x + x * radius, GLOBE.y + y * radius];

  const glow = context.createRadialGradient(GLOBE.x, GLOBE.y, radius * 0.94, GLOBE.x, GLOBE.y, radius * 1.16);
  glow.addColorStop(0, "rgba(56, 189, 248, 0.38)");
  glow.addColorStop(1, "rgba(56, 189, 248, 0)");
  context.fillStyle = glow;
  context.fillRect(0, 0, RECAP_WIDTH, RECAP_HEIGHT);

  context.save();
  context.beginPath();
  context.arc(GLOBE.x, GLOBE.y, radius, 0, Math.PI * 2);
  context.clip();
  context.fillStyle = colors.sea;
  context.fillRect(0, 0, RECAP_WIDTH, RECAP_HEIGHT);

  context.beginPath();
  for (const polygon of land?.coordinates ?? []) {
    for (const ring of polygon) {
      const outline = globe.outline(ring.map(([longitude, latitude]): LatLon => [latitude, longitude]));
      outline?.forEach((point, i) => (i === 0 ? context.moveTo(...at(point)) : context.lineTo(...at(point))));
      if (outline) context.closePath();
    }
  }
  context.fillStyle = colors.land;
  context.fill("evenodd");
  context.strokeStyle = colors.coast;
  context.lineWidth = 1.5;
  context.stroke();

  // Darker toward the edge, so it reads as a ball.
  const shade = context.createRadialGradient(
    GLOBE.x - radius * 0.3, GLOBE.y - radius * 0.35, radius * 0.2,
    GLOBE.x, GLOBE.y, radius
  );
  shade.addColorStop(0, "rgba(5, 11, 26, 0)");
  shade.addColorStop(1, "rgba(5, 11, 26, 0.6)");
  context.fillStyle = shade;
  context.fillRect(0, 0, RECAP_WIDTH, RECAP_HEIGHT);
  context.restore();

  function strokeVisible(points: GlobePoint[]) {
    context.beginPath();
    points.forEach((point, i) => {
      if (point.visible && points[i - 1]?.visible) context.lineTo(...at(point));
      else context.moveTo(...at(point));
    });
    context.stroke();
  }

  const most = Math.max(1, ...recap.routes.map(({ count }) => count));
  // The longest last, so it lies on top.
  const routes = [...recap.routes].sort((a, b) => Number(a.longest) - Number(b.longest));

  context.lineCap = "round";
  context.lineJoin = "round";
  for (const { from, to, count, longest } of routes) {
    const arc = globe.arc(from, to);
    const width = longest ? 5 : 2 + 2.5 * (count / most);

    context.strokeStyle = longest ? colors.longest : colors.route;
    context.globalAlpha = 0.16;
    context.lineWidth = width * 3.5;
    strokeVisible(arc);
    context.globalAlpha = longest ? 1 : 0.85;
    context.lineWidth = width;
    strokeVisible(arc);
  }
  context.globalAlpha = 1;

  for (const { from, to, longest } of routes) {
    for (const place of [from, to]) {
      const point = globe.point(place);
      if (!point.visible) continue;

      context.beginPath();
      context.arc(...at(point), longest ? 9 : 5.5, 0, Math.PI * 2);
      context.fillStyle = longest ? colors.longest : "#e0f2fe";
      context.fill();
    }
  }
}

/** Draws the year as a picture to save or share. */
export async function drawRecap(recap: Recap): Promise<Blob> {
  const [land, aircraft] = await Promise.all([loadLand(), loadAircraft(recap.aircraft?.name)]);
  const canvas = document.createElement("canvas");
  canvas.width = RECAP_WIDTH;
  canvas.height = RECAP_HEIGHT;

  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser could not draw the picture.");

  const family = getComputedStyle(document.body).fontFamily;
  await Promise.all([500, 700, 800].map((weight) => document.fonts.load(`${weight} 40px ${family}`))).catch(() => {});

  /** Writes one line, smaller when it does not fit. */
  function write(text: string, x: number, y: number, size: number, weight: number, color: string, room = RECAP_WIDTH - x - EDGE) {
    context!.font = `${weight} ${size}px ${family}`;
    const wide = context!.measureText(text).width;
    if (wide > room) context!.font = `${weight} ${Math.floor((size * room) / wide)}px ${family}`;
    context!.fillStyle = color;
    context!.fillText(text, x, y);
  }

  context.fillStyle = colors.night;
  context.fillRect(0, 0, RECAP_WIDTH, RECAP_HEIGHT);
  drawGlobe(context, recap, land);

  // Room for the words, whatever the globe shows behind them.
  for (const [start, end] of [[320, 0], [760, 930]]) {
    const fade = context.createLinearGradient(0, start, 0, end);
    fade.addColorStop(0, "rgba(5, 11, 26, 0)");
    fade.addColorStop(1, "rgba(5, 11, 26, 0.96)");
    context.fillStyle = fade;
    context.fillRect(0, Math.min(start, end), RECAP_WIDTH, Math.abs(end - start));
  }
  context.fillStyle = "rgba(5, 11, 26, 0.96)";
  context.fillRect(0, 930, RECAP_WIDTH, RECAP_HEIGHT - 930);

  write(`My ${recap.year} in flight`, EDGE, 136, 84, 800, colors.text);

  // Equal gaps between the totals, whatever their length.
  const widths = recap.totals.map(({ value, label }) => {
    context.font = `700 60px ${family}`;
    const wide = context.measureText(value).width;
    context.font = `500 27px ${family}`;
    return Math.max(wide, context.measureText(label).width);
  });
  const free = RECAP_WIDTH - EDGE * 2 - widths.reduce((sum, width) => sum + width, 0);
  const gap = Math.min(110, free / Math.max(1, widths.length - 1));
  let x = EDGE;
  recap.totals.forEach(({ value, label }, i) => {
    write(value, x, 984, 60, 700, colors.text);
    write(label, x, 1024, 27, 500, colors.quiet);
    x += widths[i] + gap;
  });

  const half = 540;
  let left = EDGE;
  if (recap.longest) {
    context.beginPath();
    context.arc(EDGE + 9, 1097, 9, 0, Math.PI * 2);
    context.fillStyle = colors.longest;
    context.fill();
    write("Longest flight", EDGE + 32, 1106, 27, 500, colors.quiet);
    write(`${recap.longest.from} to ${recap.longest.to}`, EDGE, 1164, 48, 700, colors.text, half - EDGE - 32);
    write(recap.longest.miles, EDGE, 1204, 27, 500, colors.quiet);
    left = half;
  }

  const favorite = recapFavorite(recap);
  if (favorite) {
    write(favorite.title, left, 1106, 27, 500, colors.quiet);
    write(favorite.name, left, 1164, 48, 700, colors.text);
    write(favorite.detail, left, 1204, 27, 500, colors.quiet);
  }
  if (aircraft) {
    const width = 350;
    const height = (width * aircraft.height) / aircraft.width;
    context.drawImage(aircraft.image, RECAP_WIDTH - EDGE - width, 1274 - height / 2, width, height);
  }
  write("flightloggy.com", EDGE, 1300, 27, 500, colors.route);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("This browser could not save the picture."))), "image/png");
  });
}
