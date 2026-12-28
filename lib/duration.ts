import { DateTime } from "luxon";

/**
 * Minutes between two local times, each in its own airport's time zone.
 * Assumes the first arrival after departure. Returns null if a value is missing.
 */
export function calculateDurationMinutes(
  flightDate: string,
  departureTime: string,
  arrivalTime: string,
  departureTimezone: string | null,
  arrivalTimezone: string | null,
) {
  if (
    !flightDate ||
    !departureTime ||
    !arrivalTime ||
    !departureTimezone ||
    !arrivalTimezone
  ) {
    return null;
  }

  const departure = DateTime.fromISO(`${flightDate}T${departureTime}`, {
    zone: departureTimezone,
  });
  let arrival = DateTime.fromISO(`${flightDate}T${arrivalTime}`, {
    zone: arrivalTimezone,
  });

  if (!departure.isValid || !arrival.isValid) return null;

  while (arrival < departure) {
    arrival = arrival.plus({ days: 1 });
  }

  return Math.round(arrival.diff(departure, "minutes").minutes);
}
