import assert from "node:assert/strict";
import { test } from "node:test";
import {
  AuthApiError,
  AuthRetryableFetchError,
  AuthSessionMissingError,
  type SupabaseClient,
} from "@supabase/supabase-js";
import { currentUser } from "./current-user.ts";

function answering(user: object | null, error: Error | null = null) {
  return { auth: { getUser: async () => ({ data: { user }, error }) } } as unknown as SupabaseClient;
}

test("gives the person who is logged in", async () => {
  assert.deepEqual(await currentUser(answering({ id: "1" })), { id: "1" });
});

test("gives null for a visitor and for a login that ended", async () => {
  assert.equal(await currentUser(answering(null, new AuthSessionMissingError())), null);
  assert.equal(await currentUser(answering(null, new AuthApiError("expired", 403, "bad_jwt"))), null);
});

test("does not take a lost connection for a visitor", async () => {
  await assert.rejects(currentUser(answering(null, new AuthRetryableFetchError("Failed to fetch", 0))), /Check your connection/);
});
