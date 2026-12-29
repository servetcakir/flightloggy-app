/**
 * What the pickers show first, before anyone types.
 *
 * Airlines: the ten that lead by flights, passengers or fleet (Wikipedia,
 * "Largest airlines in the world", 2025 and 2026 tables), then other large ones.
 * The order after the first ten is an estimate.
 */
export const popularAirlines = [
  "American Airlines",
  "Delta Air Lines",
  "United Airlines",
  "Southwest Airlines",
  "Ryanair",
  "China Eastern Airlines",
  "IndiGo",
  "China Southern Airlines",
  "Air China",
  "Turkish Airlines",
  "easyJet",
  "Lufthansa",
  "LATAM Airlines",
  "Wizz Air",
  "British Airways",
  "Emirates",
  "Air France",
  "Alaska Airlines",
  "Air Canada",
  "Qatar Airways",
  "JetBlue",
  "Pegasus Airlines",
  "All Nippon Airways",
  "Saudia",
  "KLM",
  "Japan Airlines",
  "Qantas",
  "Korean Air",
  "Singapore Airlines",
  "AJet",
];

/** Estimated from how common each type is in airline fleets, not an exact ranking. */
export const popularAircraft = [
  "Boeing 737-800",
  "Airbus A320",
  "Airbus A321",
  "Airbus A320neo",
  "Airbus A321neo",
  "Boeing 737 MAX 8",
  "Airbus A319",
  "Boeing 737-700",
  "Embraer E175",
  "Boeing 777-300ER",
  "Airbus A330-300",
  "Boeing 787-9",
  "Airbus A350-900",
  "Airbus A330-200",
  "Boeing 737-900",
  "ATR 72-600",
  "Embraer E190",
  "Airbus A220-300",
  "Bombardier CRJ900",
  "Boeing 787-8",
  "Boeing 777-200ER",
  "Boeing 737 MAX 9",
  "Boeing 757-200",
  "Boeing 767-300",
  "Bombardier Dash 8 Q400",
  "Bombardier CRJ700",
  "Boeing 787-10",
  "Airbus A330-900neo",
  "Airbus A350-1000",
  "Airbus A380-800",
];

/** Moves the popular names to the front and keeps the rest in their order. */
export function popularFirst(all: string[], popular: string[]) {
  const known = new Set(all);
  const first = popular.filter((name) => known.has(name));
  const moved = new Set(first);

  return [...first, ...all.filter((name) => !moved.has(name))];
}
