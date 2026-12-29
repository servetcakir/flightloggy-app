import assert from "node:assert/strict";
import { test } from "node:test";
import { pickFeatured } from "./achievements.ts";

function badges(earned: number, locked: number) {
  return [
    ...Array.from({ length: earned }, () => ({ unlocked: true, progress: 1, target: 1 })),
    ...Array.from({ length: locked }, (_, i) => ({ unlocked: false, progress: i, target: 100 })),
  ];
}

test("always fills six places when there are enough badges", () => {
  for (let earned = 0; earned <= 12; earned++) {
    assert.equal(pickFeatured(badges(earned, 12 - earned)).length, 6, `${earned} earned`);
  }
});

test("shows three earned badges and the three closest locked ones", () => {
  const picked = pickFeatured(badges(5, 7));

  assert.equal(picked.filter((item) => item.unlocked).length, 3);
  assert.deepEqual(
    picked.filter((item) => !item.unlocked).map((item) => item.progress),
    [6, 5, 4]
  );
});
