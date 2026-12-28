import assert from "node:assert/strict";
import { test } from "node:test";
import {
  airlines,
  getAirlineCodeFromFlightNumber,
  getAirlineNameFromFlightNumber,
} from "./airlines.ts";

test("finds airlines whose code is two letters", () => {
  assert.equal(getAirlineNameFromFlightNumber("TK180"), "Turkish Airlines");
  assert.equal(getAirlineNameFromFlightNumber(" tk 180 "), "Turkish Airlines");
  assert.equal(getAirlineNameFromFlightNumber("PD456"), "Porter Airlines");
});

test("finds airlines whose code holds a digit", () => {
  assert.equal(getAirlineNameFromFlightNumber("B6 123"), "JetBlue");
  assert.equal(getAirlineCodeFromFlightNumber("5X100"), "5X");
});

test("does not guess from three-letter codes, plain numbers or short input", () => {
  for (const value of ["THY180", "1234", "T", ""]) {
    assert.equal(getAirlineCodeFromFlightNumber(value), null);
  }
});

test("lists every code and name once", () => {
  const codes = airlines.map((airline) => airline.code);
  const names = airlines.map((airline) => airline.name.toLowerCase());

  assert.equal(new Set(codes).size, codes.length);
  assert.equal(new Set(names).size, names.length);
  assert.ok(codes.every((code) => /^[A-Z0-9]{2}$/.test(code)));
});
