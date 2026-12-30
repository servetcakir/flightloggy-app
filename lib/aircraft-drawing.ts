/** Width and height of each drawing in public/aircraft. */
const sizes: Record<string, [number, number]> = {
  "Boeing 737-100": [877, 319],
  "Boeing 737-200": [935, 319],
  "Boeing 737-300": [1026, 330],
  "Boeing 737-400": [1117, 330],
  "Boeing 737-500": [954, 330],
  "Boeing 737-600": [962, 372],
  "Boeing 737-700": [1034, 372],
  "Boeing 737-800": [1209, 372],
  "Boeing 737-900": [1288, 372],
  "Boeing 737 MAX 7": [1092, 378],
  "Boeing 737 MAX 8": [1209, 378],
  "Boeing 737 MAX 9": [1288, 378],
  "Boeing 737 MAX 10": [1338, 378],
  "Airbus A318": [974, 364],
  "Airbus A319": [1046, 341],
  "Airbus A319neo": [1046, 356],
  "Airbus A320": [1158, 341],
  "Airbus A320neo": [1158, 356],
  "Airbus A321": [1366, 341],
  "Airbus A321neo": [1366, 356],
  "Airbus A330-200": [1194, 336],
  "Airbus A330-300": [1291, 326],
  "Airbus A330-800neo": [1194, 341],
  "Airbus A330-900neo": [1291, 331],
  "Airbus A340-200": [1206, 319],
  "Airbus A340-300": [1291, 319],
  "Airbus A340-500": [1376, 341],
  "Airbus A340-600": [1525, 341],
  "Airbus A350-900": [1364, 346],
  "Airbus A350-1000": [1503, 346],
  "Airbus A380-800": [1472, 496],
  "Boeing 747-100": [1430, 374],
  "Boeing 747-200": [1430, 374],
  "Boeing 747-300": [1430, 374],
  "Boeing 747-400": [1430, 374],
  "Boeing 747-8": [1542, 379],
  "Boeing 777-200": [1293, 352],
  "Boeing 777-300": [1496, 352],
  "Boeing 777-300ER": [1496, 358],
  "Boeing 777-9": [1553, 364],
  "Boeing 787-3": [1154, 334],
  "Boeing 787-8": [1154, 334],
  "Boeing 787-9": [1276, 334],
  "Boeing 787-10": [1386, 334],
  "Airbus A220-100": [1027, 330],
  "Airbus A220-300": [1134, 330],
  "Boeing 757-200": [1242, 347],
  "Boeing 757-300": [1427, 347],
  "Boeing 767-200": [982, 307],
  "Boeing 767-300": [1111, 307],
  "Boeing 767-400": [1239, 307],
};

/** Types that look the same from the side as one above. */
const twins: Record<string, string> = {
  "Airbus A321LR": "Airbus A321neo",
  "Airbus A321XLR": "Airbus A321neo",
  "Boeing 777-200ER": "Boeing 777-200",
};

export type AircraftDrawing = { src: string; width: number; height: number };

/** The side view of an aircraft type with its nose to the right, or null without one. */
export function aircraftDrawing(name: string): AircraftDrawing | null {
  const drawn = Object.hasOwn(twins, name) ? twins[name] : name;
  if (!Object.hasOwn(sizes, drawn)) return null;

  const [width, height] = sizes[drawn];
  return { src: `/aircraft/${drawn.toLowerCase().replaceAll(" ", "-")}.svg`, width, height };
}
