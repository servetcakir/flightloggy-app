import assert from "node:assert/strict";
import { test } from "node:test";
import { passportLine } from "./passport.ts";

test("writes Turkish names with plain letters", () => {
  assert.equal(passportLine("Işıl Gökçe-Şahin", 28), "P<FLY<ISIL<GOKCE<SAHIN<<<<<<");
});

test("always has the same length", () => {
  for (const name of ["", "李", "A very long name that goes on and on and on"]) {
    assert.equal(passportLine(name).length, 36);
  }
});
