import assert from "node:assert/strict";
import { test } from "node:test";
import { initialsOf } from "./initials.ts";

test("takes the first letters of two words", () => {
  assert.equal(initialsOf("amelia mary earhart"), "AM");
  assert.equal(initialsOf("amelia.earhart@example.test"), "AE");
  assert.equal(initialsOf("  "), "U");
});
