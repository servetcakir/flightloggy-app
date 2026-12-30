/**
 * Side views of airliners, drawn from their dimensions.
 *
 * Everything is in metres. x runs back from the nose, y up from the middle of the
 * fuselage. Parts at the tail are measured from the tail (negative x), so a longer
 * version of an aircraft only needs its length and where the extra metres go.
 */
type Point = [number, number];

type Engine = {
  /** Front of the engine, and the height of its middle. */
  at: Point;
  length: number;
  height: number;
  /** Zigzag edge at the back, as on the 787. */
  chevrons?: boolean;
  /** Long and thin with no separate core, as on the first 737s. */
  slim?: boolean;
};

type Shape = {
  length: number;
  noseTop: Point[];
  noseBottom: Point[];
  /** Upper line behind the nose, for the 747's upper deck. */
  back?: Point[];
  tailTop: Point[];
  tailBottom: Point[];
  /** Front of the root, the bend above it, tip front, tip back, back of the root. */
  fin: [Point, Point, Point, Point, Point];
  /** Root front, tip front, tip back, root back. */
  stabilizer: [Point, Point, Point, Point];
  /** Root front, tip front, tip back, root back. */
  wing: [Point, Point, Point, Point];
  tip: "plain" | "raked" | "winglet" | "curved" | "fence" | "split";
  fairing: [number, number, number];
  engines: Engine[];
  cockpit: Point[][];
  /** Dark surround of the cockpit windows, as on the A350. */
  mask?: Point[];
  /** Middle of each door: x and y. */
  doors: Point[];
  /** Small exits over the wing. */
  exits?: Point[];
  doorHeight: number;
  /** From, to and height of each row of windows. */
  windows: [number, number, number][];
};

const narrowBoeing: Shape = {
  length: 39.47,
  noseTop: [[0, -0.6], [0.45, -0.02], [1.5, 0.45], [2.7, 1.12], [4.2, 1.65], [6.2, 1.93], [8.5, 2]],
  noseBottom: [[0.25, -1], [1.2, -1.55], [3.2, -1.92], [5.5, -2]],
  tailTop: [[-9, 2], [-4, 1.98], [-2, 1.85], [-1.3, 1.6]],
  tailBottom: [[-1.35, 1.2], [-2.6, 0.75], [-6, -0.45], [-10, -1.5], [-14.5, -2]],
  fin: [[-11, 1.95], [-6.9, 3.5], [-2.2, 8.95], [-0.35, 8.95], [-2, 1.8]],
  stabilizer: [[-5, 1.35], [-0.9, 2.45], [-0.01, 2.5], [-2.3, 1.2]],
  wing: [[14, -1.15], [23, 1], [24.1, 1.05], [21.8, -1.6]],
  tip: "winglet",
  fairing: [11.5, 23.5, -2.3],
  engines: [{ at: [12.9, -1.85], length: 4.4, height: 2.1 }],
  cockpit: [[[1.62, 0.44], [2.3, 0.78], [2.35, 0.36], [1.9, 0.26]], [[2.42, 0.82], [2.95, 0.95], [3, 0.42], [2.47, 0.37]], [[3.07, 0.93], [3.4, 0.82], [3.42, 0.5], [3.1, 0.43]]],
  doors: [[4.9, 0.1], [-7.4, 0.3]],
  exits: [[17.2, 0.55], [18.2, 0.55]],
  doorHeight: 1.8,
  windows: [[6.2, -8.6, 0.62]],
};

const narrowAirbus: Shape = {
  length: 37.57,
  noseTop: [[0, -0.65], [0.4, 0], [1.3, 0.5], [2.1, 1.15], [3.4, 1.68], [5.2, 1.98], [7.2, 2.07]],
  noseBottom: [[0.2, -1.1], [0.9, -1.65], [2.6, -2], [4.8, -2.07]],
  tailTop: [[-11, 2.07], [-5, 1.95], [-1.4, 1.6], [-0.01, 1.42]],
  tailBottom: [[-0.01, 0.9], [-2.2, 0.45], [-6, -0.75], [-10, -1.75], [-14, -2.07]],
  fin: [[-9.4, 2], [-7.4, 2.85], [-2.9, 7.95], [-0.85, 7.95], [-2.5, 1.65]],
  stabilizer: [[-5.6, 0.75], [-1.9, 1.8], [-0.9, 1.85], [-2.9, 0.55]],
  wing: [[11.8, -1.1], [21.4, 0.75], [22.6, 0.8], [19.6, -1.6]],
  tip: "fence",
  fairing: [10, 22, -2.35],
  engines: [{ at: [10.9, -2.15], length: 4.2, height: 2.25 }],
  cockpit: [[[1.42, 0.5], [2.02, 0.95], [2.15, 0.42], [1.62, 0.36]], [[2.12, 1], [2.8, 1.08], [2.82, 0.42], [2.25, 0.42]], [[2.9, 1.08], [3.3, 1.02], [3.45, 0.72], [3.4, 0.42], [2.92, 0.42]]],
  doors: [[5.1, 0.05], [-7.9, 0.15]],
  exits: [[14.2, 0.5], [15.1, 0.5]],
  doorHeight: 1.85,
  windows: [[6.3, -9, 0.55]],
};

const wideAirbus: Shape = {
  length: 63.66,
  noseTop: [[0, -0.75], [0.5, 0.05], [1.7, 0.75], [3, 1.5], [5, 2.25], [7.5, 2.68], [10.5, 2.82]],
  noseBottom: [[0.3, -1.4], [1.3, -2.1], [3.8, -2.68], [7, -2.82]],
  tailTop: [[-18, 2.82], [-9, 2.85], [-3, 2.7], [-0.01, 2.5]],
  tailBottom: [[-0.01, 2], [-3.5, 1.45], [-9, -0.4], [-15, -2.05], [-21, -2.82]],
  fin: [[-13.6, 2.8], [-10.9, 4.1], [-3.2, 11.7], [-0.4, 11.7], [-3.6, 2.7]],
  stabilizer: [[-8.2, 1.6], [-2, 2.9], [-0.3, 2.95], [-4, 1.35]],
  wing: [[21.5, -1.7], [40.6, 1.45], [42.2, 1.5], [36.5, -2.4]],
  tip: "winglet",
  fairing: [18.5, 40, -3.35],
  engines: [{ at: [20.2, -3], length: 5.9, height: 3.15 }],
  cockpit: [[[1.9, 0.75], [2.65, 1.2], [2.75, 0.62], [2.1, 0.55]], [[2.8, 1.25], [3.5, 1.33], [3.52, 0.62], [2.88, 0.62]], [[3.62, 1.33], [4.05, 1.27], [4.2, 0.95], [4.15, 0.62], [3.64, 0.62]]],
  doors: [[5.9, 0.35], [17.9, 0.35], [36.8, 0.35], [-12.6, 0.45]],
  doorHeight: 2.15,
  windows: [[7.3, -14, 0.65]],
};

const a350: Shape = {
  length: 66.8,
  noseTop: [[0, -1], [0.55, -0.1], [1.9, 0.95], [3.6, 1.95], [5.8, 2.6], [8.5, 2.95], [11.5, 3.04]],
  noseBottom: [[0.25, -1.7], [1.3, -2.4], [3.8, -2.9], [7, -3.04]],
  tailTop: [[-19, 3.04], [-10, 3], [-3.5, 2.55], [-0.4, 2.2]],
  tailBottom: [[-0.2, 1.75], [-4, 1], [-10, -0.95], [-16, -2.4], [-22, -3.04]],
  fin: [[-14.6, 3], [-11.6, 4.5], [-4.4, 12], [-1.5, 12], [-4, 2.55]],
  stabilizer: [[-9, 1.3], [-2.2, 2.75], [-0.6, 2.8], [-4.6, 1.05]],
  wing: [[22.6, -1.9], [43, 1.9], [44, 2], [38.5, -2.6]],
  tip: "curved",
  fairing: [19, 42.5, -3.6],
  engines: [{ at: [21.4, -3.2], length: 6.3, height: 3.55 }],
  mask: [[1.95, 0.85], [2.7, 1.42], [3.6, 1.66], [4.6, 1.62], [4.9, 1.2], [4.6, 0.72], [3.4, 0.55], [2.3, 0.55]],
  cockpit: [],
  doors: [[6.3, 0.3], [18.6, 0.3], [41.8, 0.3], [-13.2, 0.4]],
  doorHeight: 2.2,
  windows: [[7.8, -14.6, 0.65]],
};

const a380: Shape = {
  length: 72.72,
  noseTop: [[0, -1.7], [0.6, -0.4], [1.9, 0.65], [3.6, 1.9], [6, 3.15], [9.2, 3.95], [13, 4.2]],
  noseBottom: [[0.35, -2.6], [1.6, -3.5], [4.5, -4.1], [8, -4.2]],
  tailTop: [[-20, 4.2], [-12, 3.95], [-4.5, 3.1], [-0.4, 2.65]],
  tailBottom: [[-0.3, 2.1], [-4.5, 1], [-11, -1.5], [-17, -3.4], [-23, -4.2]],
  fin: [[-18.4, 4.1], [-15.2, 5.8], [-3.9, 17.6], [-0.1, 17.6], [-4.7, 3.1]],
  stabilizer: [[-12.6, 1.5], [-2.4, 3], [-0.2, 3.05], [-5.6, 1.1]],
  wing: [[17.5, -2.4], [50.6, 1.5], [52, 1.55], [42, -3.3]],
  tip: "fence",
  fairing: [14, 50, -4.75],
  engines: [{ at: [23.4, -3.6], length: 6, height: 3.6 }, { at: [32.2, -2.6], length: 6, height: 3.6 }],
  cockpit: [[[2.15, 0.7], [3, 1.3], [3.1, 0.65], [2.35, 0.55]], [[3.12, 1.35], [3.9, 1.45], [3.92, 0.65], [3.2, 0.65]], [[4, 1.45], [4.5, 1.38], [4.65, 1], [4.55, 0.65], [4.02, 0.65]]],
  doors: [[5.8, -0.6], [15.6, -0.6], [-18.4, -0.6], [20.3, 2.2], [41, 2.2], [-23, 2.2]],
  doorHeight: 2.1,
  windows: [[7.2, -19.6, -0.3], [12.4, -19, 2.5]],
};

const jumbo: Shape = {
  length: 70.66,
  noseTop: [[0, -0.5], [0.5, 0.45], [2, 1.6], [4.4, 3], [6.2, 4.05], [8, 4.4], [10, 4.5]],
  back: [[20, 4.5], [23.5, 4.2], [28, 3.55], [32, 3.35]],
  noseBottom: [[0.3, -1.4], [1.6, -2.35], [5, -3.15], [9, -3.35]],
  tailTop: [[-20, 3.35], [-10, 3.2], [-4, 2.75], [-1, 2.45]],
  tailBottom: [[-0.9, 2], [-5, 1.05], [-11, -0.95], [-18, -2.75], [-25, -3.35]],
  fin: [[-15.8, 3.3], [-13.7, 4.4], [-3.4, 13.7], [-0.01, 13.7], [-3.2, 2.7]],
  stabilizer: [[-12, 1.7], [-1.9, 3.1], [-0.01, 3.15], [-5.4, 1.35]],
  wing: [[18.5, -2.3], [48.6, 1.3], [50.6, 1.4], [38.6, -2.9]],
  tip: "winglet",
  fairing: [16.5, 41, -3.75],
  engines: [{ at: [23.4, -3.1], length: 5.4, height: 2.75 }, { at: [33, -2.1], length: 5.4, height: 2.75 }],
  cockpit: [[[4.75, 3.05], [5.5, 3.5], [5.6, 2.92], [4.95, 2.82]], [[5.66, 3.55], [6.4, 3.68], [6.42, 2.95], [5.74, 2.94]], [[6.52, 3.66], [7, 3.5], [7, 3], [6.54, 2.95]]],
  doors: [[9.3, -0.1], [18.9, -0.1], [40.8, -0.1], [-15.8, 0], [15, 2.85]],
  doorHeight: 2.1,
  windows: [[2.8, -17, 0.35], [9.2, 21, 3.05]],
};

const triple: Shape = {
  length: 73.86,
  noseTop: [[0, -0.95], [0.5, -0.05], [1.8, 0.85], [3.4, 1.8], [5.6, 2.55], [8.5, 3], [11.5, 3.1]],
  noseBottom: [[0.3, -1.65], [1.4, -2.4], [4, -2.95], [7.5, -3.1]],
  tailTop: [[-20, 3.1], [-10, 3.05], [-4, 2.75], [-0.9, 2.55]],
  // The 777 ends in an upright blade, not a cone.
  tailBottom: [[-0.75, 1.1], [-1.6, 0.6], [-6, -0.35], [-13, -1.95], [-19, -2.85], [-24, -3.1]],
  fin: [[-14.8, 3.05], [-12.3, 4.4], [-3.9, 13.4], [-0.9, 13.4], [-3.9, 2.75]],
  stabilizer: [[-9.8, 1.5], [-1.7, 2.75], [-0.01, 2.8], [-4.8, 1.2]],
  wing: [[25.8, -1.9], [47.5, 1.4], [49.7, 1.75], [42, -2.6]],
  tip: "raked",
  fairing: [22.3, 47, -3.65],
  engines: [{ at: [25, -3.25], length: 7, height: 3.95 }],
  cockpit: [[[2, 0.85], [2.8, 1.35], [2.9, 0.72], [2.2, 0.62]], [[2.98, 1.42], [3.75, 1.6], [3.78, 0.76], [3.05, 0.74]], [[3.87, 1.6], [4.4, 1.45], [4.42, 0.9], [3.9, 0.78]]],
  doors: [[6.4, 0.2], [17.6, 0.2], [29.2, 0.2], [45.6, 0.2], [-13.6, 0.3]],
  doorHeight: 2.2,
  windows: [[7.8, -15, 0.55]],
};

const dreamliner: Shape = {
  length: 62.81,
  noseTop: [[0, -0.85], [0.45, -0.15], [1.6, 0.75], [3.2, 1.75], [5.2, 2.5], [7.8, 2.88], [10.5, 2.97]],
  noseBottom: [[0.2, -1.45], [1.1, -2.1], [3.4, -2.75], [6.5, -2.97]],
  tailTop: [[-20, 2.97], [-10, 2.9], [-3.5, 2.5], [-0.3, 2.2]],
  tailBottom: [[-0.1, 1.8], [-4, 1.05], [-10, -0.75], [-16, -2.25], [-22.5, -2.97]],
  fin: [[-14.2, 2.9], [-10.8, 4.2], [-3.9, 12.2], [-0.9, 12.2], [-3.9, 2.55]],
  stabilizer: [[-9.8, 1.15], [-2.4, 2.7], [-0.9, 2.75], [-5.2, 0.85]],
  wing: [[21.6, -1.9], [40.4, 2], [42.7, 2.75], [35.6, -2.45]],
  tip: "raked",
  fairing: [18.4, 40, -3.5],
  engines: [{ at: [20.6, -2.95], length: 6, height: 3.55, chevrons: true }],
  cockpit: [[[1.75, 0.65], [2.95, 1.42], [3.2, 0.72], [2.1, 0.48]], [[3.08, 1.48], [4.4, 1.82], [4.75, 0.98], [3.34, 0.75]]],
  doors: [[6.1, 0.2], [18.4, 0.2], [37.4, 0.2], [-13.4, 0.3]],
  doorHeight: 2.15,
  windows: [[7.6, -15, 0.65]],
};

/**
 * A version of a shape: the metres added in front of and behind the wing, then any
 * parts that differ.
 */
function version(base: Shape, length: number, front: number, changes: Partial<Shape> = {}): Shape {
  const shape = { ...base, ...changes, length };
  const move = (x: number) => (x < 0 || x < shape.fairing[0] - 1.5 ? x : x + front);
  const movePoint = ([x, y]: Point): Point => [move(x), y];

  return {
    ...shape,
    wing: shape.wing.map(([x, y]) => [x + front, y]) as Shape["wing"],
    fairing: [shape.fairing[0] + front, shape.fairing[1] + front, shape.fairing[2]],
    engines: shape.engines.map((engine) => ({ ...engine, at: [engine.at[0] + front, engine.at[1]] })),
    doors: shape.doors.map(movePoint),
    exits: shape.exits?.map(([x, y]) => [x + front, y]),
  };
}

const leap = [{ at: [12.5, -1.8] as Point, length: 4.6, height: 2.35, chevrons: true }];
const classic: Partial<Shape> = {
  tip: "plain",
  fin: [[-11, 1.95], [-6.6, 3.4], [-2.5, 7.9], [-0.5, 7.9], [-2, 1.8]],
  engines: [{ at: [13, -1.8], length: 4.1, height: 1.95 }],
  exits: [[17.6, 0.55]],
};
const original: Partial<Shape> = { ...classic, engines: [{ at: [14.6, -1.95], length: 6.6, height: 1.35, slim: true }] };
const neo: Partial<Shape> = { tip: "curved", engines: [{ at: [10.5, -2.2], length: 4.5, height: 2.5 }] };
const tall318: Shape["fin"] = [[-9.4, 2], [-7.4, 2.85], [-2.5, 8.7], [-0.5, 8.7], [-2.5, 1.65]];
const tallWide: Shape["fin"] = [[-13.6, 2.8], [-10.9, 4.1], [-2.9, 12.3], [-0.2, 12.3], [-3.6, 2.7]];
const fourSmall: Partial<Shape> = {
  engines: [{ at: [21.4, -2.95], length: 4.7, height: 2.35 }, { at: [29.4, -1.75], length: 4.7, height: 2.35 }],
};
const fourLarge: Partial<Shape> = {
  fin: tallWide,
  engines: [{ at: [20.4, -3], length: 5.5, height: 2.95 }, { at: [28, -1.9], length: 5.5, height: 2.95 }],
};
const shortDeck: Partial<Shape> = {
  tip: "plain",
  back: [[13, 4.5], [16.5, 4.15], [20.5, 3.5], [24, 3.35]],
  doors: jumbo.doors.slice(0, 4),
  windows: [jumbo.windows[0], [9.2, 14, 3.05]],
};

const shapes: Record<string, Shape> = {
  "Boeing 737-100": version(narrowBoeing, 28.65, -4.6, original),
  "Boeing 737-200": version(narrowBoeing, 30.53, -3.7, original),
  "Boeing 737-300": version(narrowBoeing, 33.4, -2.6, classic),
  "Boeing 737-400": version(narrowBoeing, 36.45, -0.8, { ...classic, exits: narrowBoeing.exits }),
  "Boeing 737-500": version(narrowBoeing, 31.01, -3.6, classic),
  "Boeing 737-600": version(narrowBoeing, 31.24, -3.9, { exits: [[17.6, 0.55]], tip: "plain" }),
  "Boeing 737-700": version(narrowBoeing, 33.63, -2.9, { exits: [[17.6, 0.55]] }),
  "Boeing 737-800": narrowBoeing,
  "Boeing 737-900": version(narrowBoeing, 42.11, 1.5),
  "Boeing 737 MAX 7": version(narrowBoeing, 35.56, -1.9, { tip: "split", engines: leap }),
  "Boeing 737 MAX 8": version(narrowBoeing, 39.52, 0, { tip: "split", engines: leap }),
  "Boeing 737 MAX 9": version(narrowBoeing, 42.16, 1.5, { tip: "split", engines: leap }),
  "Boeing 737 MAX 10": version(narrowBoeing, 43.8, 2.5, { tip: "split", engines: leap }),

  "Airbus A318": version(narrowAirbus, 31.44, -2.4, { fin: tall318, exits: [[14.6, 0.5]] }),
  "Airbus A319": version(narrowAirbus, 33.84, -1.6, { exits: [[14.6, 0.5]] }),
  "Airbus A319neo": version(narrowAirbus, 33.84, -1.6, { ...neo, exits: [[14.6, 0.5]] }),
  "Airbus A320": narrowAirbus,
  "Airbus A320neo": version(narrowAirbus, 37.57, 0, neo),
  "Airbus A321": version(narrowAirbus, 44.51, 4.27),
  "Airbus A321neo": version(narrowAirbus, 44.51, 4.27, neo),
  "Airbus A321LR": version(narrowAirbus, 44.51, 4.27, neo),
  "Airbus A321XLR": version(narrowAirbus, 44.51, 4.27, neo),

  "Airbus A330-200": version(wideAirbus, 58.82, -2.1, { fin: tallWide }),
  "Airbus A330-300": wideAirbus,
  "Airbus A330-800neo": version(wideAirbus, 58.82, -2.1, { fin: tallWide, tip: "curved", engines: [{ at: [19.8, -3.05], length: 6.2, height: 3.5 }] }),
  "Airbus A330-900neo": version(wideAirbus, 63.66, 0, { tip: "curved", engines: [{ at: [19.8, -3.05], length: 6.2, height: 3.5 }] }),

  "Airbus A340-200": version(wideAirbus, 59.4, -2.1, fourSmall),
  "Airbus A340-300": version(wideAirbus, 63.69, 0, fourSmall),
  "Airbus A340-500": version(wideAirbus, 67.93, 2.7, fourLarge),
  "Airbus A340-600": version(wideAirbus, 75.36, 8, fourLarge),

  "Airbus A350-900": a350,
  "Airbus A350-1000": version(a350, 73.79, 4),
  "Airbus A380-800": a380,

  "Boeing 747-100": version(jumbo, 70.66, 0, shortDeck),
  "Boeing 747-200": version(jumbo, 70.66, 0, shortDeck),
  "Boeing 747-300": version(jumbo, 70.66, 0, { tip: "plain" }),
  "Boeing 747-400": jumbo,
  "Boeing 747-8": version(jumbo, 76.25, 4.1, {
    tip: "raked",
    back: [[24, 4.5], [27.5, 4.2], [32, 3.55], [36, 3.35]],
    windows: [jumbo.windows[0], [9.2, 25, 3.05]],
    engines: [{ at: [23, -3.2], length: 5.8, height: 3.1, chevrons: true }, { at: [32.6, -2.2], length: 5.8, height: 3.1, chevrons: true }],
  }),

  "Boeing 777-200": version(triple, 63.73, -5.3, { tip: "plain", engines: [{ at: [25.4, -3.15], length: 6.6, height: 3.6 }], doors: [triple.doors[0], [16.4, 0.2], [45.6, 0.2], triple.doors[4]] }),
  "Boeing 777-200ER": version(triple, 63.73, -5.3, { tip: "plain", engines: [{ at: [25.4, -3.15], length: 6.6, height: 3.6 }], doors: [triple.doors[0], [16.4, 0.2], [45.6, 0.2], triple.doors[4]] }),
  "Boeing 777-300": version(triple, 73.86, 0, { tip: "plain", engines: [{ at: [25.4, -3.15], length: 6.6, height: 3.6 }] }),
  "Boeing 777-300ER": triple,
  "Boeing 777-9": version(triple, 76.73, 1.6, { engines: [{ at: [24.4, -3.35], length: 7.3, height: 4.35 }] }),

  "Boeing 787-3": version(dreamliner, 56.72, -3.05, { tip: "winglet" }),
  "Boeing 787-8": version(dreamliner, 56.72, -3.05),
  "Boeing 787-9": dreamliner,
  "Boeing 787-10": version(dreamliner, 68.28, 3.05),
};

export type Tone = "body" | "fairing" | "fin" | "wing" | "engine" | "shade" | "dark" | "line" | "faint";

export type AircraftDrawing = {
  width: number;
  height: number;
  /** The parts from back to front. */
  parts: { d: string; tone: Tone }[];
};

const SCALE = 10;
const EDGE = 0.4;

/** The side view of an aircraft type with its nose to the right, or null without one. */
export function drawAircraft(name: string): AircraftDrawing | null {
  const shape = Object.hasOwn(shapes, name) ? shapes[name] : null;
  if (!shape) return null;

  const { length } = shape;
  const engineBottom = Math.min(...shape.engines.map((engine) => engine.at[1] - engine.height / 2));
  const top = shape.fin[2][1] + EDGE;
  const bottom = Math.min(engineBottom, shape.fairing[2]) - EDGE;

  const round = (value: number) => Math.round(value * SCALE * 10) / 10;
  /** A point as SVG coordinates. Negative x counts from the tail. */
  const at = ([x, y]: Point) => `${round(length + EDGE - (x < 0 ? length + x : x))} ${round(top - y)}`;
  const polygon = (points: Point[]) => `M${points.map(at).join("L")}Z`;
  const line = (points: Point[]) => `M${points.map(at).join("L")}`;
  const between = (a: Point, b: Point, share: number): Point => [a[0] + (b[0] - a[0]) * share, a[1] + (b[1] - a[1]) * share];
  /** A smooth curve through the points. */
  const curve = (given: Point[]) => {
    const points = given.map(([x, y]): Point => [x < 0 ? length + x : x, y]);
    return points
      .slice(1)
      .map((end, i) => {
        const start = points[i];
        const before = points[i - 1] ?? start;
        const after = points[i + 2] ?? end;
        const reach = Math.abs(end[0] - start[0]) + Math.abs(end[1] - start[1]);
        const pull = (a: Point, b: Point): Point => {
          const size = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
          return [((b[0] - a[0]) / size) * reach * 0.3, ((b[1] - a[1]) / size) * reach * 0.3];
        };
        const out = pull(before, end);
        const into = pull(start, after);
        return `C${at([start[0] + out[0], start[1] + out[1]])} ${at([end[0] - into[0], end[1] - into[1]])} ${at(end)}`;
      })
      .join("");
  };

  const parts: AircraftDrawing["parts"] = [];
  const add = (tone: Tone, d: string) => parts.push({ tone, d });

  // Fin, with the rudder and the line that splits it.
  const [finRoot, finBend, finTip, finBack, finEnd] = shape.fin;
  add("fin", `M${at([finRoot[0], finRoot[1] - 0.5])}L${at(finRoot)}Q${at([finBend[0] - 0.9, finBend[1] - 0.95])} ${at(finBend)}L${at([finTip[0] - 0.25, finTip[1] - 0.3])}Q${at(finTip)} ${at([finTip[0] + 0.5, finTip[1]])}L${at(finBack)}L${at(finEnd)}L${at([finEnd[0], finEnd[1] - 0.8])}Z`);
  const rudderTop = between(finTip, finBack, 0.42);
  const rudderEnd: Point = [finEnd[0] - (finBack[0] - finTip[0]) * 0.95, finEnd[1]];
  add("line", line([[rudderTop[0], rudderTop[1] - 0.25], rudderEnd]));
  const split = 0.52;
  add("faint", line([between(rudderTop, rudderEnd, split), between(finBack, finEnd, split)]));

  // Fuselage.
  const upper = [...shape.noseTop, ...(shape.back ?? []), ...shape.tailTop];
  const lower = [...shape.tailBottom, ...[...shape.noseBottom].reverse()];
  add("body", `M${at(upper[0])}${curve([...upper, ...lower, upper[0]])}Z`);
  // The end of the tail, where the small generator breathes out.
  const tailEnd = shape.tailTop[shape.tailTop.length - 1];
  const tailUnder = shape.tailBottom[0];
  add("shade", polygon([tailEnd, tailUnder, [tailUnder[0] - 0.55, tailUnder[1] - 0.05], [tailEnd[0] - 0.55, tailEnd[1] + 0.03]]));

  // Nose cone, belly fairing and antennas.
  add("faint", `M${at([shape.noseTop[2][0] * 0.8, shape.noseTop[1][1] + (shape.noseTop[2][1] - shape.noseTop[1][1]) * 0.72])}Q${at([shape.noseTop[2][0] * 1.05, shape.noseTop[0][1]])} ${at([shape.noseBottom[1][0] * 0.9, shape.noseBottom[1][1] + 0.12])}`);
  const belly = shape.noseBottom[shape.noseBottom.length - 1][1];
  const [fairingFront, fairingBack, fairingDepth] = shape.fairing;
  const fairingTop = belly * 0.6;
  const slope = (fairingBack - fairingFront) * 0.2;
  add("fairing", `M${at([fairingFront, belly * 0.95])}C${at([fairingFront + slope * 0.5, belly * 0.75])} ${at([fairingFront + slope, fairingTop])} ${at([fairingFront + slope * 2, fairingTop])}L${at([fairingBack - slope * 2, fairingTop])}C${at([fairingBack - slope, fairingTop])} ${at([fairingBack - slope * 0.4, belly * 0.75])} ${at([fairingBack, belly * 0.95])}C${at([fairingBack - slope * 0.7, belly * 1.03])} ${at([fairingBack - slope * 1.1, fairingDepth])} ${at([fairingBack - slope * 1.8, fairingDepth])}L${at([fairingFront + slope * 1.5, fairingDepth])}C${at([fairingFront + slope * 0.9, fairingDepth])} ${at([fairingFront + slope * 0.5, belly * 1.03])} ${at([fairingFront, belly * 0.95])}Z`);

  const crown = shape.tailTop[0][1];
  const antenna = (x: number, y: number, up: number) => polygon([[x, y - 0.1 * up], [x + 0.35, y + 0.4 * up], [x + 0.62, y + 0.4 * up], [x + 0.6, y - 0.1 * up]]);
  add("fin", antenna(length * 0.56, crown, 1) + antenna(shape.fairing[0] * 0.78, belly, -1));

  // Windows and doors.
  const openings = [...shape.doors, ...(shape.exits ?? [])].map(([x, y]): Point => [x < 0 ? length + x : x, y]);
  let row = "";
  for (const [from, to, y] of shape.windows) {
    const end = to < 0 ? length + to : to;
    for (let x = from; x < end; x += 0.62) {
      const clear = openings.every(([door, height]) => Math.abs(door - x) > 0.85 || Math.abs(height - y) > 1.4);
      if (clear) row += polygon([[x - 0.13, y + 0.22], [x + 0.13, y + 0.22], [x + 0.13, y - 0.2], [x - 0.13, y - 0.2]]);
    }
  }
  add("dark", row);
  const box = ([x, y]: Point, width: number, height: number) => polygon([[x - width / 2, y + height / 2], [x + width / 2, y + height / 2], [x + width / 2, y - height / 2], [x - width / 2, y - height / 2]]);
  const resolve = ([x, y]: Point): Point => [x < 0 ? length + x : x, y];
  add("line", shape.doors.map((door) => box(resolve(door), 1.05, shape.doorHeight)).join(""));
  add("dark", shape.doors.map(([x, y]) => box(resolve([x, y + shape.doorHeight * 0.2]), 0.24, 0.4)).join(""));
  if (shape.exits) add("line", shape.exits.map((exit) => box(exit, 0.6, 1)).join(""));
  // Cargo doors, low on the body in front of and behind the wing.
  const cargoHeight = Math.abs(belly) * 0.46;
  add("faint", [Math.max(fairingFront - 5.5, 6.8), length - (length - fairingBack) * 0.8].map((x) => box([x, belly * 0.6], cargoHeight * 1.45, cargoHeight)).join(""));

  // Cockpit windows.
  if (shape.mask) add("dark", `M${at(shape.mask[0])}${curve([...shape.mask, shape.mask[0]])}Z`);
  if (shape.cockpit.length) add("dark", shape.cockpit.map(polygon).join(""));

  // Tail plane, with the elevator line.
  const [tailRoot, tailTip, tailBack, tailEndRoot] = shape.stabilizer.map(resolve);
  add("wing", `M${at(tailRoot)}Q${at(between(tailRoot, tailTip, 0.55))} ${at(tailTip)}L${at(tailBack)}L${at(tailEndRoot)}Q${at([(tailRoot[0] + tailEndRoot[0]) / 2, tailEndRoot[1] - 0.18])} ${at(tailRoot)}Z`);
  add("faint", line([between(tailRoot, tailEndRoot, 0.72), between(tailTip, tailBack, 0.6)]));

  // Wing, seen from its tip: a thin blade that rises to the back.
  const [root, tip, tipBack, rootBack] = shape.wing;
  const upperBend: Point = [root[0] + (tip[0] - root[0]) * 0.55, root[1] + (tip[1] - root[1]) * 0.34];
  const lowerBend: Point = [rootBack[0] + (tipBack[0] - rootBack[0]) * 0.3, rootBack[1] + (tipBack[1] - rootBack[1]) * 0.42];
  const size = Math.abs(belly);
  let wingTip = `L${at(tipBack)}`;
  if (shape.tip === "raked") wingTip = `Q${at(between(tip, tipBack, 0.6))} ${at([tipBack[0] + size * 0.35, tipBack[1] + size * 0.2])}L${at([tipBack[0] + size * 0.15, tipBack[1] - 0.1])}`;
  if (shape.tip === "winglet" || shape.tip === "split") {
    const height = size * (size < 2.5 ? 1.15 : 0.62);
    wingTip = `Q${at([tip[0] + 0.35, tip[1] + 0.1])} ${at([tip[0] + height * 0.42, tip[1] + height])}L${at([tip[0] + height * 0.42 + 0.55, tip[1] + height])}L${at(tipBack)}`;
  }
  if (shape.tip === "curved") {
    const height = size * (size < 2.5 ? 1.1 : 0.72);
    wingTip = `C${at([tip[0] + 0.8, tip[1] + 0.2])} ${at([tip[0] + 1, tip[1] + height * 0.55])} ${at([tip[0] + height * 0.75, tip[1] + height])}C${at([tipBack[0] + height * 0.5, tip[1] + height * 0.7])} ${at([tipBack[0] + 0.3, tip[1] + 0.3])} ${at(tipBack)}`;
  }
  // The fairings that hide the flap rails.
  const rails = [0.16, 0.38, 0.6].map((share) => {
    const [x, y] = between(rootBack, tipBack, share);
    const long = (rootBack[0] - root[0]) * 0.2;
    const drop = size * 0.13;
    return `M${at([x - long, y - drop * (1 - share)])}C${at([x - long * 0.4, y - drop * 2.4])} ${at([x + long * 0.3, y - drop * 1.8])} ${at([x + long * 0.8, y - drop * 0.4])}L${at([x, y + drop * 0.6])}Z`;
  });
  add("shade", rails.join(""));
  add("wing", `M${at(root)}Q${at(upperBend)} ${at(tip)}${wingTip}Q${at(lowerBend)} ${at(rootBack)}Q${at([(root[0] + rootBack[0]) / 2, Math.min(root[1], rootBack[1]) - 0.35])} ${at(root)}Z`);
  add("faint", `M${at(between(root, rootBack, 0.82))}Q${at([lowerBend[0] - size * 0.35, lowerBend[1] + 0.12])} ${at(between(tip, tipBack, 0.55))}`);
  if (shape.tip === "fence") add("wing", polygon([[tip[0] - 0.1, tip[1] + 0.05], [tip[0] + size * 0.4, tip[1] + size * 0.32], [tipBack[0] + size * 0.22, tipBack[1] + size * 0.3], [tipBack[0], tipBack[1] - 0.05], [tipBack[0] + size * 0.05, tipBack[1] - size * 0.24], [tip[0] + size * 0.28, tip[1] - size * 0.2]]));
  if (shape.tip === "split") add("wing", polygon([[tip[0] + 0.2, tip[1]], [tipBack[0] + 0.7, tip[1] - 0.95], [tipBack[0] + 1, tip[1] - 0.95], [tipBack[0], tip[1]]]));

  // Engines, the one nearest the body first.
  for (const engine of shape.engines) {
    const [x, y] = engine.at;
    const half = engine.height / 2;
    const back = x + engine.length;

    // The pylon that holds it: a blade from the top of the engine back to the wing.
    const pylonTop = y + half + engine.height * 0.16;
    add("shade", `M${at([x + engine.length * 0.34, y + half * 0.9])}Q${at([x + engine.length * 0.6, pylonTop])} ${at([back + engine.length * 0.05, pylonTop])}L${at([back + engine.length * 0.5, y + half * 0.95])}L${at([back + engine.length * 0.1, y + half * 0.35])}Z`);

    if (engine.slim) {
      add("engine", `M${at([x + 0.12, y + half * 0.85])}Q${at([x + 0.6, y + half])} ${at([x + 1.4, y + half])}L${at([back - 1.4, y + half * 0.95])}L${at([back, y + half * 0.6])}L${at([back, y - half * 0.6])}L${at([back - 1.4, y - half])}L${at([x + 1.2, y - half])}Q${at([x + 0.4, y - half])} ${at([x, y - half * 0.85])}Z`);
      add("faint", line([[back - 1.4, y + half * 0.95], [back - 1.4, y - half]]) + line([[x + 0.5, y + half * 0.95], [x + 0.4, y - half * 0.96]]));
      continue;
    }

    const nozzle = half * 0.72;
    const plug = back + engine.length * 0.42;
    add("shade", `M${at([back - 0.5, y + nozzle * 0.72])}L${at([back + engine.length * 0.2, y + nozzle * 0.46])}L${at([plug, y + 0.05])}L${at([back + engine.length * 0.2, y - nozzle * 0.42])}L${at([back - 0.5, y - nozzle * 0.72])}Z`);
    let edge = "";
    if (engine.chevrons) {
      const teeth = 5;
      for (let i = 0; i <= teeth * 2; i++) edge += `L${at([back - (i % 2 ? 0 : engine.length * 0.07), y + nozzle - (nozzle * i) / teeth])}`;
    } else {
      edge = `L${at([back, y + nozzle])}Q${at([back + 0.12, y])} ${at([back, y - nozzle])}`;
    }
    const cowl = `C${at([x + engine.length * 0.06, y + half])} ${at([x + engine.length * 0.2, y + half])} ${at([x + engine.length * 0.42, y + half])}C${at([x + engine.length * 0.7, y + half * 0.98])} ${at([x + engine.length * 0.85, y + half * 0.86])} ${at([back - (engine.chevrons ? engine.length * 0.07 : 0), y + nozzle])}`;
    add("engine", `M${at([x + 0.18, y + half * 0.86])}${cowl}${edge}C${at([x + engine.length * 0.85, y - half * 0.88])} ${at([x + engine.length * 0.65, y - half])} ${at([x + engine.length * 0.36, y - half])}C${at([x + engine.length * 0.14, y - half])} ${at([x, y - half * 0.96])} ${at([x - 0.05, y - half * 0.84])}Q${at([x - engine.length * 0.035, y])} ${at([x + 0.18, y + half * 0.86])}Z`);
    // The dark intake, the metal lip and the joints of the cowling.
    add("dark", `M${at([x + 0.18, y + half * 0.84])}Q${at([x - engine.length * 0.035, y])} ${at([x - 0.05, y - half * 0.82])}Q${at([x + engine.length * 0.05, y])} ${at([x + 0.18, y + half * 0.84])}Z`);
    const joint = (share: number, tall: number) => `M${at([x + engine.length * share, y + half * tall])}Q${at([x + engine.length * (share - 0.03), y])} ${at([x + engine.length * share, y - half * tall])}`;
    add("line", joint(0.13, 0.97));
    add("faint", joint(0.5, 0.99));
  }

  return { width: round(length + EDGE * 2), height: round(top - bottom), parts };
}
