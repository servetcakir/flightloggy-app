export const INACTIVITY_LIMIT = 30 * 60 * 1000; // 30 minutes

type Store = Pick<Storage, "getItem" | "setItem">;

const KEY = "flightloggy-last-activity";

/**
 * Remembers when the person last did something, in a place every tab can read.
 * A tab left in the background then sees that another tab is in use.
 */
export function createActivityClock(store: Store | null, now: () => number = Date.now) {
  let last = now();

  function latest() {
    try {
      const shared = Number(store?.getItem(KEY));
      // A time in the future means the computer's clock was changed.
      if (shared > last && shared <= now()) last = shared;
    } catch {
      // Storage can be blocked. This tab then keeps its own time.
    }
    return last;
  }

  return {
    record() {
      last = now();
      try {
        store?.setItem(KEY, String(last));
      } catch {
        // See latest().
      }
    },
    /** Compares real time, so it is right after the computer was asleep. */
    isExpired() {
      return now() - latest() >= INACTIVITY_LIMIT;
    },
  };
}
