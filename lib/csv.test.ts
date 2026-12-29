import assert from "node:assert/strict";
import { test } from "node:test";
import { parseCsv } from "./csv.ts";

test("reads quoted values with commas, quotes and new lines", () => {
  assert.deepEqual(parseCsv('a,b\r\n"1, 2","say ""hi""\nthere"\r\n'), [
    ["a", "b"],
    ["1, 2", 'say "hi"\nthere'],
  ]);
});

test("reads files saved by Excel with a byte order mark and semicolons", () => {
  assert.deepEqual(parseCsv("\uFEFFa;b;c\n1,5;;3"), [
    ["a", "b", "c"],
    ["1,5", "", "3"],
  ]);
});

test("reads tabs, empty files and a quote inside a value", () => {
  assert.deepEqual(parseCsv("a\tb\n1\t2"), [["a", "b"], ["1", "2"]]);
  assert.deepEqual(parseCsv(""), []);
  assert.deepEqual(parseCsv('a,b\n5" screen,x'), [["a", "b"], ['5" screen', "x"]]);
});
