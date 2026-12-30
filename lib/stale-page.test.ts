import assert from "node:assert/strict";
import { test } from "node:test";
import { shouldReload } from "./stale-page.ts";

function memory() {
  const saved = new Map<string, string>();

  return {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => void saved.set(key, value),
  };
}

const missingFile = Object.assign(new Error("Loading chunk 9342 failed."), { name: "ChunkLoadError" });
const NOON = Date.UTC(2026, 11, 30, 12);

test("reloads once when a file of an older version is gone", () => {
  const storage = memory();

  assert.equal(shouldReload(missingFile, storage, NOON), true);
  assert.equal(shouldReload(missingFile, storage, NOON + 5_000), false);
});

test("reloads again after a later update", () => {
  const storage = memory();

  shouldReload(missingFile, storage, NOON);
  assert.equal(shouldReload(missingFile, storage, NOON + 3_600_000), true);
});

test("knows a missing style file too", () => {
  assert.equal(shouldReload(new Error("Loading CSS chunk 12 failed."), memory(), NOON), true);
});

test("does not reload for other errors, or when storage is blocked", () => {
  const blocked = {
    getItem: () => {
      throw new Error("blocked");
    },
    setItem: () => {},
  };

  assert.equal(shouldReload(new TypeError("x is undefined"), memory(), NOON), false);
  assert.equal(shouldReload(missingFile, blocked, NOON), false);
});
