import { newlyEarned, type Achievement } from "@/lib/achievements";
import { createClient } from "@/lib/supabase/client";
import { countriesByAirport, loadAirports, loadFlights } from "@/lib/supabase/flights";
import type { Flight } from "@/lib/types/flight";

export const BADGES_EARNED = "flightloggy:badges-earned";

/**
 * Call after flights are saved. Compares all flights with how they were before,
 * and tells BadgeNotice about new badges. `before` turns the list of now into
 * the list of then. The flights are safe already, so a failure stays silent.
 */
export async function celebrateNewBadges(before: (now: Flight[]) => Flight[]) {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const now = await loadFlights(supabase, user.id);
    const countries = countriesByAirport(await loadAirports(supabase, now));
    const badges = newlyEarned(before(now), now, countries);

    if (badges.length > 0) {
      window.dispatchEvent(new CustomEvent<Achievement[]>(BADGES_EARNED, { detail: badges }));
    }
  } catch (error) {
    console.warn("New badges could not be checked.", error);
  }
}
