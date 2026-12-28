"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Calendar, Clock, Plane, Route, Lightbulb } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { aircraftSpecs } from "@/lib/data/aircraft-specs";
import { getAirlineLogoPathFromName } from "@/lib/data/airlines";

type Flight = {
  id: string;
  flight_number: string | null;
  flight_date: string | null;
  airline_name: string | null;
  departure_airport: string | null;
  arrival_airport: string | null;
  aircraft_type: string | null;
  distance_miles: number | null;
  duration_minutes: number | null;
  departure_time: string | null;
  arrival_time: string | null;
  notes: string | null;
};

function formatDate(date: string | null) {
  if (!date) return "No date";

  const parsed = new Date(`${date}T12:00:00`);

  return parsed.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function formatTime(time: string | null) {
  if (!time) return "—";
  return time.slice(0, 5);
}

function formatDuration(minutes: number | null) {
  if (!minutes) return "—";

  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;

  return `${hours}h ${mins}m`;
}

export default function FlightDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const [flight, setFlight] = useState<Flight | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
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

      if (data?.departure_airport) {
        const { data: departureAirport } = await supabase
          .from("airports")
          .select("airport_name")
          .eq("iata_code", data.departure_airport)
          .single();
      
        setDepartureAirportName(
          departureAirport?.airport_name || ""
        );
      }
      
      if (data?.arrival_airport) {
        const { data: arrivalAirport } = await supabase
          .from("airports")
          .select("airport_name")
          .eq("iata_code", data.arrival_airport)
          .single();
      
        setArrivalAirportName(
          arrivalAirport?.airport_name || ""
        );
      }

      setLoading(false);
    }

    fetchFlight();
  }, [flightId, router]);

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
      value: flight.distance_miles
        ? `${Math.round(flight.distance_miles).toLocaleString()} mi`
        : "—",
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
      <Link
        href="/flights"
        className="mb-6 inline-flex items-center gap-2 text-sm text-sky-300 hover:text-sky-200"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to flights
      </Link>
  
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
    {flight.departure_airport || "—"}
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
    {flight.arrival_airport || "—"}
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
      {flight.airline_name || "Unknown Airline"}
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
    </main>
  );
}
