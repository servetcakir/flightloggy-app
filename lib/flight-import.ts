import { parseCsv } from "./csv.ts";
import { getAirlineNameFromFlightNumber } from "./data/airlines.ts";
import { calculateDistanceMiles } from "./distance.ts";
import { calculateDurationMinutes } from "./duration.ts";
import { cabinClasses, type Flight } from "./types/flight.ts";

export const MAX_IMPORT_ROWS = 5000;

export type NewFlight = Omit<Flight, "id">;
export type Problem = { row: number; message: string };
export type ImportAirport = {
  iata_code: string;
  latitude: number;
  longitude: number;
  timezone: string | null;
};

type Field = Exclude<keyof NewFlight, "duration_minutes" | "distance_miles">;
type Draft = { row: number; flight: Record<Field, string | null> };
type FlightKeyFields = Pick<
  Flight,
  "flight_number" | "flight_date" | "departure_airport" | "arrival_airport"
>;

/** The column names of the FlightLoggy export. Miles and duration are worked out again. */
const columns: Record<Field, string> = {
  flight_number: "Flight Number",
  flight_date: "Date",
  airline_name: "Airline",
  departure_airport: "Departure Airport",
  arrival_airport: "Arrival Airport",
  departure_time: "Departure Time",
  arrival_time: "Arrival Time",
  aircraft_type: "Aircraft Type",
  notes: "Notes",
  seat: "Seat",
  cabin_class: "Cabin Class",
  tail_number: "Tail Number",
};

const requiredColumns: Field[] = [
  "flight_number",
  "flight_date",
  "departure_airport",
  "arrival_airport",
  "departure_time",
  "arrival_time",
];

const simplify = (value: string) => value.toLowerCase().replace(/[^a-z]/g, "");

function isRealDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

/** "9:05", "09:05" and "09:05:00" become "09:05". Anything else becomes null. */
function readTime(value: string) {
  const match = value.match(/^(\d{1,2}):(\d{2})(:\d{2})?$/);
  if (!match || Number(match[1]) > 23 || Number(match[2]) > 59) return null;

  return `${match[1].padStart(2, "0")}:${match[2]}`;
}

/** Reads the file and checks each row on its own. Airports are checked in planImport. */
export function readFlights(text: string): { drafts: Draft[]; problems: Problem[]; fileError?: string } {
  const [header = [], ...rows] = parseCsv(text);
  const names = header.map(simplify);
  const position = (field: Field) => names.indexOf(simplify(columns[field]));
  const missing = requiredColumns.filter((field) => position(field) === -1);

  if (missing.length > 0) {
    return {
      drafts: [],
      problems: [],
      fileError: `This file has no column named ${missing.map((field) => `"${columns[field]}"`).join(", ")}.`,
    };
  }

  if (rows.length > MAX_IMPORT_ROWS) {
    return {
      drafts: [],
      problems: [],
      fileError: `This file has more than ${MAX_IMPORT_ROWS.toLocaleString("en-US")} rows. Split it into smaller files.`,
    };
  }

  const drafts: Draft[] = [];
  const problems: Problem[] = [];

  rows.forEach((values, index) => {
    if (values.every((value) => value.trim() === "")) return;

    const row = index + 2; // Counted as in a spreadsheet, where the names are row 1.
    const read = (field: Field) => values[position(field)]?.trim() ?? "";
    const errors: string[] = [];

    const flightNumber = read("flight_number").toUpperCase();
    const airline = read("airline_name") || getAirlineNameFromFlightNumber(flightNumber);
    const departureTime = readTime(read("departure_time"));
    const arrivalTime = readTime(read("arrival_time"));
    const seat = read("seat").toUpperCase();
    const tailNumber = read("tail_number").toUpperCase();
    const cabin = read("cabin_class");
    const cabinClass = cabinClasses.find((item) => simplify(item.label) === simplify(cabin))?.value;

    if (!flightNumber) errors.push("the flight number is missing");
    else if (!airline) errors.push("the airline is missing");
    if (!isRealDate(read("flight_date"))) {
      errors.push(`the date "${read("flight_date")}" is not written like 2026-12-30`);
    }
    if (!departureTime) errors.push(`the departure time "${read("departure_time")}" is not written like 09:30`);
    if (!arrivalTime) errors.push(`the arrival time "${read("arrival_time")}" is not written like 09:30`);
    if (seat.length > 10) errors.push("the seat is longer than 10 characters");
    if (tailNumber.length > 12) errors.push("the tail number is longer than 12 characters");
    if (cabin && !cabinClass) {
      errors.push(`the class "${cabin}" is not ${cabinClasses.map((item) => item.label).join(", ")}`);
    }

    if (errors.length > 0) {
      problems.push({ row, message: errors.join("; ") });
      return;
    }

    drafts.push({
      row,
      flight: {
        flight_number: flightNumber,
        flight_date: read("flight_date"),
        airline_name: airline,
        departure_airport: read("departure_airport").toUpperCase(),
        arrival_airport: read("arrival_airport").toUpperCase(),
        departure_time: departureTime,
        arrival_time: arrivalTime,
        aircraft_type: read("aircraft_type") || null,
        notes: read("notes") || null,
        seat: seat || null,
        cabin_class: cabinClass ?? null,
        tail_number: tailNumber || null,
      },
    });
  });

  return { drafts, problems };
}

/** The same number, day and route is the same flight. "TK 180" equals "TK180". */
function flightKey(flight: FlightKeyFields) {
  return [
    (flight.flight_number ?? "").replace(/\s/g, "").toUpperCase(),
    flight.flight_date,
    flight.departure_airport,
    flight.arrival_airport,
  ].join("|");
}

/** Sorts the rows into new flights, flights that are already saved, and problems. */
export function planImport(drafts: Draft[], airports: ImportAirport[], saved: FlightKeyFields[]) {
  const airportByCode = new Map(airports.map((airport) => [airport.iata_code, airport]));
  const seen = new Set(saved.map(flightKey));
  const ready: NewFlight[] = [];
  const problems: Problem[] = [];
  let duplicates = 0;

  for (const { row, flight } of drafts) {
    const codes = [flight.departure_airport ?? "", flight.arrival_airport ?? ""];
    const [from, to] = codes.map((code) => airportByCode.get(code));

    if (!from || !to) {
      const unknown = codes.filter((code) => !airportByCode.has(code));
      problems.push({
        row,
        message: unknown.map((code) => (code ? `the airport "${code}" is not known` : "an airport is missing")).join("; "),
      });
      continue;
    }

    const key = flightKey(flight);
    if (seen.has(key)) {
      duplicates++;
      continue;
    }
    seen.add(key);

    ready.push({
      ...flight,
      distance_miles: calculateDistanceMiles(from.latitude, from.longitude, to.latitude, to.longitude),
      duration_minutes: calculateDurationMinutes(
        flight.flight_date ?? "",
        flight.departure_time ?? "",
        flight.arrival_time ?? "",
        from.timezone,
        to.timezone
      ),
    });
  }

  return { ready, duplicates, problems };
}
