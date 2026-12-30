"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { currentUser } from "@/lib/supabase/current-user";
import { loadAirports, type Airport } from "@/lib/supabase/flights";
import { aircraftSpecs } from "@/lib/data/aircraft-specs";
import { AircraftInfo } from "@/components/aircraft-info";
import { BoardingPass } from "@/components/boarding-pass";
import { FlightForm } from "@/components/flight-form";
import type { Flight } from "@/lib/types/flight";

export default function FlightDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const [flight, setFlight] = useState<Flight | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [airports, setAirports] = useState<Airport[]>([]);

  const flightId = params.id as string;

  useEffect(() => {
    async function fetchFlight() {
      const supabase = createClient();

      try {
        const user = await currentUser(supabase);

        if (!user) {
          router.replace("/auth");
          return;
        }

        const { data, error } = await supabase
          .from("flights")
          .select("*")
          .eq("id", flightId)
          .eq("user_id", user.id)
          .single();

        if (error) throw error;
        setFlight(data);
      } catch (problem) {
        setError(problem instanceof Error ? problem.message : "This flight could not be loaded.");
      }

      setLoading(false);
    }

    fetchFlight();
  }, [flightId, router]);

  const departureCode = flight?.departure_airport;
  const arrivalCode = flight?.arrival_airport;

  useEffect(() => {
    let current = true;

    loadAirports(createClient(), [
      { departure_airport: departureCode ?? null, arrival_airport: arrivalCode ?? null },
    ])
      // An edit can change the airports while this is on its way.
      .then((loaded) => current && setAirports(loaded))
      // The airport names are extra. The flight shows without them.
      .catch(() => {});

    return () => {
      current = false;
    };
  }, [departureCode, arrivalCode]);

  async function deleteFlight() {
    if (!window.confirm("Delete this flight? This cannot be undone.")) return;

    setIsDeleting(true);
    setDeleteError("");

    const { error } = await createClient().from("flights").delete().eq("id", flightId);

    if (error) {
      setDeleteError(error.message);
      setIsDeleting(false);
      return;
    }

    router.push("/flights");
  }

  if (loading) {
    return (
      <main className="page-container text-white">
        <p>Loading flight details...</p>
      </main>
    );
  }

  if (error || !flight) {
    return (
      <main className="page-container">
        <Link
          href="/flights"
          className="mb-6 inline-flex items-center gap-2 text-sm text-sky-300 hover:text-sky-200"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to flights
        </Link>

        <div className="rounded-xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-300">
          Error: {error || "Flight not found."}
        </div>
      </main>
    );
  }

  const aircraftSpec = flight.aircraft_type
  ? aircraftSpecs[flight.aircraft_type]
  : null;

  return (
    <main className="page-container">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/flights"
          className="inline-flex items-center gap-2 text-sm text-sky-300 hover:text-sky-200"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to flights
        </Link>

        {!isEditing && (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              disabled={isDeleting}
              className="inline-flex items-center gap-2 rounded-lg border border-sky-400/30 bg-sky-500/10 px-3 py-2 text-xs font-medium text-sky-300 transition hover:bg-sky-500/20 disabled:opacity-60"
            >
              <Pencil className="h-4 w-4" />
              Edit
            </button>
            <button
              type="button"
              onClick={deleteFlight}
              disabled={isDeleting}
              className="inline-flex items-center gap-2 rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-300 transition hover:bg-red-500/20 disabled:opacity-60"
            >
              <Trash2 className="h-4 w-4" />
              {isDeleting ? "Deleting..." : "Delete"}
            </button>
          </div>
        )}
      </div>

      {deleteError && (
        <p className="mb-6 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {deleteError}
        </p>
      )}

      {isEditing && (
        <div className="glass-card">
          <div className="border-b border-white/10 px-6 py-4">
            <h1 className="font-semibold text-white">Edit flight</h1>
          </div>
          <FlightForm
            flight={flight}
            onSaved={(saved) => {
              setFlight(saved);
              setIsEditing(false);
            }}
            onCancel={() => setIsEditing(false)}
          />
        </div>
      )}

      {!isEditing && (
        <div className="space-y-6">
          <BoardingPass flight={flight} airports={airports} />

          {flight.notes && (
            <section className="glass-card p-6 sm:px-8">
              <h2 className="text-lg font-semibold text-white">Notes</h2>
              <p className="mt-2 max-w-prose whitespace-pre-wrap leading-relaxed text-slate-300">{flight.notes}</p>
            </section>
          )}

          {aircraftSpec && <AircraftInfo spec={aircraftSpec} />}
        </div>
      )}
    </main>
  );
}
