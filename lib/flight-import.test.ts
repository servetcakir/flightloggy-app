import assert from "node:assert/strict";
import { test } from "node:test";
import { flightsToCsv } from "./flight-format.ts";
import { MAX_IMPORT_ROWS, planImport, readFlights } from "./flight-import.ts";
import type { Flight } from "./types/flight.ts";

const airports = [
  { iata_code: "IST", latitude: 41.26, longitude: 28.74, timezone: "Europe/Istanbul" },
  { iata_code: "DFW", latitude: 32.9, longitude: -97.04, timezone: "America/Chicago" },
];

const flight: Flight = {
  id: "1",
  flight_number: "TK180",
  flight_date: "2026-12-15",
  airline_name: "Turkish Airlines",
  departure_airport: "IST",
  arrival_airport: "DFW",
  departure_time: "09:00",
  arrival_time: "13:00",
  duration_minutes: 780,
  distance_miles: 6261,
  aircraft_type: "Boeing 787-9",
  notes: 'Window, "great"\nview',
  seat: "2K",
  cabin_class: "premium_economy",
  tail_number: "TC-LGA",
};

const header = "Flight Number,Date,Airline,Departure Airport,Arrival Airport,Departure Time,Arrival Time";
const good = "TK180,2026-12-15,Turkish Airlines,IST,DFW,09:00,13:00";

function run(text: string, saved: Flight[] = []) {
  const { drafts, problems, fileError } = readFlights(text);
  const plan = planImport(drafts, airports, saved);
  return { ...plan, fileError, problems: [...problems, ...plan.problems] };
}

test("an exported flight comes back exactly the same", () => {
  const { id, ...expected } = flight;
  const { ready, problems, duplicates } = run(flightsToCsv([flight]));

  assert.ok(id);
  assert.deepEqual(problems, []);
  assert.equal(duplicates, 0);
  assert.deepEqual(ready, [expected]);
});

test("reads an older export, without seat, class and tail number", () => {
  const { ready } = run(`${header}\n${good}`);

  assert.equal(ready.length, 1);
  assert.deepEqual([ready[0].seat, ready[0].cabin_class, ready[0].tail_number], [null, null, null]);
});

test("skips flights that are saved already or appear twice in the file", () => {
  const twice = `${header}\n${good}\ntk 180,2026-12-15,THY,ist,dfw,9:00,13:00\n`;

  assert.deepEqual([run(twice).ready.length, run(twice).duplicates], [1, 1]);
  assert.deepEqual([run(twice, [flight]).ready.length, run(twice, [flight]).duplicates], [0, 2]);
});

test("the same flight number on another day is a new flight", () => {
  assert.equal(run(`${header}\n${good.replace("12-15", "12-16")}`, [flight]).ready.length, 1);
});

test("explains what is wrong, with the row number a spreadsheet shows", () => {
  const { ready, problems } = run(
    [
      header,
      good,
      "",
      ",2026-12-15,,IST,DFW,09:00,13:00",
      "TK1,12/15/2026,,IST,DFW,09:00,13:00",
      "TK1,2026-02-30,,IST,DFW,09:00,13:00",
      "TK1,2026-12-15,,IST,DFW,25:00,",
      "TK1,2026-12-15,,IST,QQQ,09:00,13:00",
      "TK1,2026-12-15,,,DFW,09:00,13:00",
    ].join("\n")
  );

  assert.equal(ready.length, 1);
  assert.deepEqual(problems, [
    { row: 4, message: "the flight number is missing" },
    { row: 5, message: 'the date "12/15/2026" is not written like 2026-12-30' },
    { row: 6, message: 'the date "2026-02-30" is not written like 2026-12-30' },
    {
      row: 7,
      message:
        'the departure time "25:00" is not written like 09:30; the arrival time "" is not written like 09:30',
    },
    { row: 8, message: 'the airport "QQQ" is not known' },
    { row: 9, message: "an airport is missing" },
  ]);
});

test("refuses values the database would refuse", () => {
  const { problems } = run(
    `${header},Seat,Cabin Class,Tail Number\n${good},12345678901,Sofa,1234567890123`
  );

  assert.match(problems[0].message, /seat.*tail number.*"Sofa"/);
});

test("finds a missing airline from the flight number", () => {
  assert.equal(run(`${header}\n${good.replace("Turkish Airlines", "")}`).ready[0].airline_name, "Turkish Airlines");
});

test("refuses files that are not a flight list or are too long", () => {
  assert.match(run("name,age\nA,1").fileError ?? "", /no column named "Flight Number", "Date"/);
  assert.match(run("").fileError ?? "", /no column named/);
  assert.match(run(`${header}${`\n${good}`.repeat(MAX_IMPORT_ROWS + 1)}`).fileError ?? "", /more than 5,000 rows/);
});
