"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { currentUser } from "@/lib/supabase/current-user";
import { loadAirports, loadFlights, type Airport } from "@/lib/supabase/flights";
import type { Flight } from "@/lib/types/flight";

/** All flights of this person and their airports. `extraAirport` is loaded even without a flight there. */
export function useMyFlights(extraAirport: string | null = null) {
  const router = useRouter();
  const [flights, setFlights] = useState<Flight[]>([]);
  const [airports, setAirports] = useState<Airport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let current = true;

    async function load() {
      try {
        const supabase = createClient();
        const user = await currentUser(supabase);

        if (!user) {
          router.replace("/auth");
          return;
        }

        const loaded = await loadFlights(supabase, user.id);
        const places = await loadAirports(supabase, [
          ...loaded,
          { departure_airport: extraAirport, arrival_airport: null },
        ]);

        if (!current) return;
        setFlights(loaded);
        setAirports(places);
      } catch (problem) {
        if (!current) return;
        setError(problem instanceof Error ? problem.message : "Your flights could not be loaded.");
      }
      setLoading(false);
    }

    load();

    return () => {
      current = false;
    };
  }, [extraAirport, router]);

  return { flights, airports, loading, error };
}
