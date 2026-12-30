const RELOADED_AT = "flightloggy:reloaded-at";
const WAIT_MS = 60 * 1000;

type ReloadStorage = Pick<Storage, "getItem" | "setItem">;

/**
 * Whether a reload can solve this error. A tab that was open during an update asks for
 * files that are gone. Says yes once a minute at most, so a page cannot reload forever.
 */
export function shouldReload(error: Error, storage: ReloadStorage, now = Date.now()) {
  if (error.name !== "ChunkLoadError" && !/^Loading (CSS )?chunk /.test(error.message)) return false;

  try {
    if (now - Number(storage.getItem(RELOADED_AT)) < WAIT_MS) return false;

    storage.setItem(RELOADED_AT, String(now));
    return true;
  } catch {
    // Without storage, a second failure could not be told from the first.
    return false;
  }
}
