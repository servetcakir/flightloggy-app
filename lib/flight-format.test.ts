import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { flightsToCsv, formatDate, formatDuration, formatMiles, formatTime } from "./flight-format.ts";
import { cabinClasses, flightToForm, type Flight } from "./types/flight.ts";

const flight: Flight = {
  id: "1",
  flight_number: "TK180",
  flight_date: "2026-12-15",
  airline_name: "Turkish Airlines",
  departure_airport: "IST",
  arrival_airport: "DFW",
  departure_time: "09:00:00",
  arrival_time: "13:05:00",
  duration_minutes: 725,
  distance_miles: 5900,
  aircraft_type: null,
  notes: 'Window, "great" view',
  seat: "12A",
  cabin_class: "premium_economy",
  tail_number: "TC-LGA",
};

test("formats a flight for reading", () => {
  assert.equal(formatDate("2026-12-15"), "December 15, 2026");
  assert.equal(formatDate("2026-12-15", "short"), "Dec 15, 2026");
  assert.equal(formatTime("09:00:00"), "09:00");
  assert.equal(formatDuration(725), "12h 5m");
  assert.equal(formatMiles(5900), "5,900 mi");
});

test("exports every field, with quotes and commas kept", () => {
  const [header, row] = flightsToCsv([flight]).split("\n");

  assert.equal(
    header,
    '"Flight Number","Date","Airline","Departure Airport","Arrival Airport","Departure Time","Arrival Time","Aircraft Type","Distance Miles","Duration Minutes","Duration","Notes","Seat","Cabin Class","Tail Number"'
  );
  assert.equal(
    row,
    '"TK180","2026-12-15","Turkish Airlines","IST","DFW","09:00","13:05",,"5900","725","12h 5m","Window, ""great"" view","12A","Premium economy","TC-LGA"'
  );
});

test("fills the edit form, also from a flight saved without the new fields", () => {
  assert.equal(flightToForm(flight).seat, "12A");
  assert.equal(flightToForm(flight).aircraft_type, "");

  const { seat, cabin_class, tail_number, ...old } = flight;
  const form = flightToForm(old as Flight);
  assert.deepEqual([form.seat, form.cabin_class, form.tail_number], ["", "", ""]);
  assert.ok(seat && cabin_class && tail_number);
});

test("the database accepts exactly the cabin classes in the form", () => {
  const allowed = `cabin_class in (${cabinClasses.map((item) => `'${item.value}'`).join(", ")})`;

  for (const file of ["schema.sql", "add-flight-extras.sql"]) {
    const sql = readFileSync(new URL(`../supabase/${file}`, import.meta.url), "utf8");
    assert.ok(sql.includes(allowed), file);
  }
});
