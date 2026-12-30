"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Armchair,
  ArrowLeft,
  Calendar,
  Clock,
  Lightbulb,
  Pencil,
  Plane,
  Route,
  Tag,
  Trash2,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { aircraftSpecs } from "@/lib/data/aircraft-specs";
import { getAirlineLogoPathFromName } from "@/lib/data/airlines";
import { FlightForm } from "@/components/flight-form";
import { formatDate, formatDuration, formatMiles, formatTime } from "@/lib/flight-format";
import { airlineHref, airportHref } from "@/lib/places";
import { getCabinClassLabel, type Flight } from "@/lib/types/flight";

export default function FlightDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const [flight, setFlight] = useState<Flight | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [departureAirportName, setDepartureAirportName] = useState("");
  const [arrivalAirportName, setArrivalAirportName] = useState("");

  const flightId = params.id as string;

  useEffect(() => {
    async function fetchFlight() {
      const supabase = createClient();

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        router.push("/auth");
        return;
      }

      const { data, error } = await supabase
        .from("flights")
        .select("*")
        .eq("id", flightId)
        .eq("user_id", user.id)
        .single();

      if (error) {
        setError(error.message);
      } else {
        setFlight(data);
      }

      setLoading(false);
    }

    fetchFlight();
  }, [flightId, router]);

  const departureCode = flight?.departure_airport;
  const arrivalCode = flight?.arrival_airport;

  useEffect(() => {
    let current = true;

    async function fetchAirportNames() {
      const codes = [departureCode, arrivalCode].filter(Boolean);
      if (codes.length === 0) return;

      const { data } = await createClient()
        .from("airports")
        .select("iata_code, airport_name")
        .in("iata_code", codes);

      // An edit can change the airports while this is on its way.
      if (!current) return;

      const nameOf = (code?: string | null) =>
        data?.find((airport) => airport.iata_code === code)?.airport_name || "";

      setDepartureAirportName(nameOf(departureCode));
      setArrivalAirportName(nameOf(arrivalCode));
    }

    fetchAirportNames();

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

  const detailCards = [
    {
      label: "Date",
      value: formatDate(flight.flight_date),
      icon: Calendar,
    },
    {
      label: "Departure",
      value: formatTime(flight.departure_time),
      icon: Clock,
    },
    {
      label: "Arrival",
      value: formatTime(flight.arrival_time),
      icon: Clock,
    },
    {
      label: "Distance",
      value: formatMiles(flight.distance_miles),
      icon: Route,
    },
    {
      label: "Duration",
      value: formatDuration(flight.duration_minutes),
      icon: Clock,
    },
    {
      label: "Aircraft",
      value: flight.aircraft_type || "—",
      icon: Plane,
    },
    // Optional, so they take up room only when filled in.
    ...[
      { label: "Seat", value: flight.seat, icon: Armchair },
      { label: "Class", value: getCabinClassLabel(flight.cabin_class), icon: Armchair },
      { label: "Tail number", value: flight.tail_number, icon: Tag },
    ].filter((item) => item.value),
  ];

  const airlineLogoPath = flight.airline_name
  ? getAirlineLogoPathFromName(flight.airline_name)
  : null;

  const aircraftSpec = flight.aircraft_type
  ? aircraftSpecs[flight.aircraft_type]
  : null;

  const category =
  aircraftSpec?.name.includes("787") ||
  aircraftSpec?.name.includes("777") ||
  aircraftSpec?.name.includes("747") ||
  aircraftSpec?.name.includes("A330") ||
  aircraftSpec?.name.includes("A340") ||
  aircraftSpec?.name.includes("A350") ||
  aircraftSpec?.name.includes("A380")

    ? "Widebody"

    : "Narrowbody";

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
        <>
  
      {/* Route Hero */}
      <div className="mb-6 glass-card overflow-hidden p-8">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-sky-300">
            Flight Route
          </p>
  
          <div className="mt-6 flex flex-col items-center justify-center gap-5 sm:flex-row">
          <div className="text-center">
  <p className="text-sm text-slate-400">From</p>

  <p className="text-5xl font-bold text-white">
    {flight.departure_airport ? (
      <Link href={airportHref(flight.departure_airport)} className="transition hover:text-sky-300">
        {flight.departure_airport}
      </Link>
    ) : (
      "—"
    )}
  </p>

  {departureAirportName && (
    <p className="mt-2 max-w-[220px] text-xs text-slate-500">
      {departureAirportName}
    </p>
  )}
</div>
  
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-500/10 ring-1 ring-sky-400/30">
              <Plane className="h-7 w-7 rotate-90 text-sky-300 sm:rotate-0" />
            </div>
  
            <div className="text-center">
  <p className="text-sm text-slate-400">To</p>

  <p className="text-5xl font-bold text-white">
    {flight.arrival_airport ? (
      <Link href={airportHref(flight.arrival_airport)} className="transition hover:text-sky-300">
        {flight.arrival_airport}
      </Link>
    ) : (
      "—"
    )}
  </p>

  {arrivalAirportName && (
    <p className="mt-2 max-w-[220px] text-xs text-slate-500">
      {arrivalAirportName}
    </p>
  )}
</div>
</div>
  
<div className="mx-auto mt-8 flex max-w-md items-center justify-center gap-4 rounded-2xl border border-white/10 bg-white/5 px-5 py-4">
  {airlineLogoPath && (
    <img
      src={airlineLogoPath}
      alt={flight.airline_name || "Airline logo"}
      className="h-12 w-16 rounded-lg bg-white object-contain p-2"
      onError={(e) => {
        e.currentTarget.style.display = "none";
      }}
    />
  )}

  <div className="text-left">
    <p className="text-lg font-semibold text-white">
      {flight.flight_number || "Unknown Flight"}
    </p>

    <p className="text-sm text-slate-400">
      {flight.airline_name ? (
        <Link
          href={airlineHref(flight.airline_name)}
          className="underline decoration-sky-400/40 underline-offset-4 hover:text-sky-300"
        >
          {flight.airline_name}
        </Link>
      ) : (
        "Unknown Airline"
      )}
      {flight.aircraft_type ? ` · ${flight.aircraft_type}` : ""}
    </p>
  </div>
</div>
  </div>
  </div>

      {/* Flight Information */}
      <div className="glass-card p-6">
        <div className="mb-6 flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-500/10 ring-1 ring-sky-400/20">
            <Plane className="h-7 w-7 text-sky-300" />
          </div>
  
          <div>
            <h2 className="text-xl font-semibold text-white">
              Flight Information
            </h2>
            <p className="text-sm text-slate-400">
              {formatDate(flight.flight_date)}
            </p>
          </div>
        </div>
  
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {detailCards.map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-white/10 bg-white/5 p-4"
            >
              <div className="mb-2 flex items-center justify-between">
                <p className="text-sm text-slate-400">{item.label}</p>
                <item.icon className="h-4 w-4 text-sky-300" />
              </div>
  
              <p className="font-semibold text-white">{item.value}</p>
            </div>
          ))}
        </div>
      </div>

      {aircraftSpec && (
  <div className="relative mt-6 overflow-hidden glass-card p-6">
    <div
  className="
  absolute
  -right-14
  -top-8
  opacity-[0.025]
  pointer-events-none
"
>
  <Plane
    className="
    h-72
    w-72
    rotate-[15deg]
    text-sky-300
    "
  />
</div>
<div className="relative z-10 mb-5 flex items-center justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-sky-300">
          Aircraft Information
        </p>
        <h2 className="mt-1 text-2xl font-bold text-white">
          {aircraftSpec.name}
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">

        <span
className="
rounded-full
bg-indigo-500/15
px-3
py-1
text-xs
font-medium
text-indigo-300
"
>
{category}
</span>

<span
className="
rounded-full
bg-sky-500/15
px-3
py-1
text-xs
font-medium
text-sky-300
"
>
{aircraftSpec.name.split(" ")[0]}
</span>

</div>
      </div>
    </div>

    <div className="relative z-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {[
        ["Capacity", aircraftSpec.capacity],
        ["Range", aircraftSpec.range],
        ["Cruise", aircraftSpec.cruiseSpeed],
        ["Ceiling", aircraftSpec.ceiling],
        ["First Flight", aircraftSpec.firstFlight],
      ].map(([label, value]) => (
        <div
          key={label}
          className="rounded-xl border border-white/10 bg-white/5 p-4"
        >
          <p className="text-sm text-slate-400">{label}</p>
          <p className="mt-1 font-semibold text-white">{value}</p>
        </div>
      ))}
    </div>

    <div className="relative z-10 mt-5 rounded-xl border border-sky-400/10 bg-sky-500/5 p-4">
      <div className="mb-2 flex items-center gap-2">

    <Lightbulb className="h-4 w-4 text-sky-300"/>

    <p className="text-xs font-semibold uppercase tracking-wide text-sky-300">
        Fun Fact
    </p>

</div>
      <p className="text-sm leading-relaxed text-slate-300">
        {aircraftSpec.funFact}
      </p>
    </div>
  </div>
)}
  
      {/* Notes */}
      <div className="mt-6 glass-card p-6">
        <h2 className="mb-3 font-semibold text-white">Notes</h2>
  
        {flight.notes ? (
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-300">
            {flight.notes}
          </p>
        ) : (
          <p className="text-sm text-slate-500">
            No notes saved for this flight.
          </p>
        )}
      </div>
        </>
      )}
    </main>
  );
}
