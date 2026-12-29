import { getCabinClassLabel, type Flight } from "./types/flight.ts";

export function formatDate(date: string | null, month: "long" | "short" = "long") {
  if (!date) return "No date";

  // Noon local time, so the date does not shift to the day before.
  return new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
    year: "numeric",
    month,
    day: "numeric",
  });
}

export function formatTime(time: string | null) {
  return time ? time.slice(0, 5) : "—";
}

export function formatDuration(minutes: number | null) {
  return minutes ? `${Math.floor(minutes / 60)}h ${minutes % 60}m` : "—";
}

export function formatMiles(miles: number | null) {
  return miles ? `${Math.round(Number(miles)).toLocaleString("en-US")} mi` : "—";
}

function escapeCsvValue(value: string | number | null | undefined) {
  if (value === null || value === undefined) return "";

  return `"${String(value).replace(/"/g, '""')}"`;
}

const csvColumns: [string, (flight: Flight) => string | number | null | undefined][] = [
  ["Flight Number", (flight) => flight.flight_number],
  ["Date", (flight) => flight.flight_date],
  ["Airline", (flight) => flight.airline_name],
  ["Departure Airport", (flight) => flight.departure_airport],
  ["Arrival Airport", (flight) => flight.arrival_airport],
  ["Departure Time", (flight) => flight.departure_time?.slice(0, 5)],
  ["Arrival Time", (flight) => flight.arrival_time?.slice(0, 5)],
  ["Aircraft Type", (flight) => flight.aircraft_type],
  ["Distance Miles", (flight) => flight.distance_miles],
  ["Duration Minutes", (flight) => flight.duration_minutes],
  ["Duration", (flight) => (flight.duration_minutes ? formatDuration(flight.duration_minutes) : "")],
  ["Notes", (flight) => flight.notes],
  ["Seat", (flight) => flight.seat],
  ["Cabin Class", (flight) => getCabinClassLabel(flight.cabin_class)],
  ["Tail Number", (flight) => flight.tail_number],
];

export function flightsToCsv(flights: Flight[]) {
  return [
    csvColumns.map(([header]) => escapeCsvValue(header)).join(","),
    ...flights.map((flight) => csvColumns.map(([, read]) => escapeCsvValue(read(flight))).join(",")),
  ].join("\n");
}
