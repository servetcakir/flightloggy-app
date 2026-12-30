import { isAuthRetryableFetchError, type SupabaseClient } from "@supabase/supabase-js";

/** The person who is logged in, or null. Throws when that cannot be checked, for example without a connection. */
export async function currentUser(supabase: Pick<SupabaseClient, "auth">) {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (isAuthRetryableFetchError(error)) {
    throw new Error("FlightLoggy could not be reached. Check your connection and try again.");
  }

  return user;
}
