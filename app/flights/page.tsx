"use client";

import { useEffect, useState } from "react";
import { ChevronRight, Plane } from "lucide-react";
import Link from "next/link";
import { getAirlineLogoPath } from "@/lib/data/airlines";
import { flightsToCsv, formatDate, formatDuration, formatMiles, formatTime } from "@/lib/flight-format";
import { createClient } from "@/lib/supabase/client";
import type { Flight } from "@/lib/types/flight";

const sorters: Record<string, (a: Flight, b: Flight) => number> = {
  newest: (a, b) => (b.flight_date || "").localeCompare(a.flight_date || ""),
  oldest: (a, b) => (a.flight_date || "").localeCompare(b.flight_date || ""),
  most_miles: (a, b) => Number(b.distance_miles || 0) - Number(a.distance_miles || 0),
  least_miles: (a, b) => Number(a.distance_miles || 0) - Number(b.distance_miles || 0),
  longest: (a, b) => Number(b.duration_minutes || 0) - Number(a.duration_minutes || 0),
  shortest: (a, b) => Number(a.duration_minutes || 0) - Number(b.duration_minutes || 0),
};

const csvButtonClass =
  "inline-flex items-center justify-center rounded-xl border border-sky-400/30 bg-sky-500/10 px-4 py-2.5 text-sm font-semibold text-sky-300 transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.02] hover:bg-sky-500/20";

function uniqueValues(values: (string | null)[]) {
  return Array.from(new Set(values.filter(Boolean))) as string[];
}

function downloadCsv(flights: Flight[]) {
  const url = URL.createObjectURL(
    new Blob([flightsToCsv(flights)], { type: "text/csv;charset=utf-8;" })
  );
  const link = document.createElement("a");

  link.href = url;
  link.download = `flightloggy-flights-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function AirportEnd({ code, time, align }: { code: string | null; time: string | null; align?: string }) {
  return (
    <span className={`shrink-0 ${align ?? ""}`}>
      <span className="block text-xl font-bold leading-tight text-white">{code || "—"}</span>
      <span className="block text-xs text-slate-400">{formatTime(time)}</span>
    </span>
  );
}

function FlightCard({ flight }: { flight: Flight }) {
  const logoPath = getAirlineLogoPath(flight.flight_number);

  return (
    <Link
      href={`/flights/${flight.id}`}
      className="group grid items-center gap-x-6 gap-y-4 rounded-2xl border border-white/10 bg-white/5 px-5 py-4 transition-colors hover:border-sky-400/30 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1.3fr)_minmax(0,1fr)_auto]"
    >
      <span className="flex min-w-0 items-center gap-3">
        <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-sky-500/10">
          <Plane className="h-5 w-5 text-sky-300" />
          {logoPath && (
            <img
              src={logoPath}
              alt=""
              className="absolute inset-0 h-full w-full bg-white object-contain p-1"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          )}
        </span>
        <span className="min-w-0">
          <span className="block font-semibold text-white">{flight.flight_number || "No flight number"}</span>
          <span className="block truncate text-sm text-slate-400">{flight.airline_name || "Unknown airline"}</span>
        </span>
      </span>

      <span className="flex items-center gap-3">
        <AirportEnd code={flight.departure_airport} time={flight.departure_time} />
        <span className="flex min-w-0 flex-1 flex-col items-center gap-1 text-xs text-slate-400">
          {formatDuration(flight.duration_minutes)}
          <span className="h-px w-full bg-gradient-to-r from-sky-400/20 via-sky-400/70 to-sky-400/20" />
        </span>
        <AirportEnd code={flight.arrival_airport} time={flight.arrival_time} align="text-right" />
      </span>

      <span className="flex min-w-0 items-baseline justify-between gap-3 text-sm md:block">
        <span className="block text-slate-200">{formatDate(flight.flight_date, "short")}</span>
        <span className="block truncate text-slate-400">{flight.aircraft_type || formatMiles(flight.distance_miles)}</span>
      </span>

      <span className="hidden items-center gap-1 text-sm font-medium text-sky-300 md:flex">
        Details
        <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}

export default function FlightsPage() {
  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [airlineFilter, setAirlineFilter] = useState("all");
  const [aircraftFilter, setAircraftFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  useEffect(() => {
    async function fetchFlights() {
      const supabase = createClient();

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        setError("You must be logged in to view flights.");
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("flights")
        .select("*")
        .eq("user_id", user.id)
        .order("flight_date", { ascending: false });

      if (error) {
        setError(error.message);
      } else {
        setFlights(data || []);
      }

      setLoading(false);
    }

    fetchFlights();
  }, []);

  const search = searchQuery.trim().toLowerCase();

  const filteredFlights = flights
    .filter(
      (flight) =>
        (airlineFilter === "all" || flight.airline_name === airlineFilter) &&
        (aircraftFilter === "all" || flight.aircraft_type === aircraftFilter) &&
        [
          flight.flight_number,
          flight.airline_name,
          flight.departure_airport,
          flight.arrival_airport,
          flight.aircraft_type,
          flight.tail_number,
          flight.notes,
        ].some((value) => (value || "").toLowerCase().includes(search))
    )
    .sort(sorters[sortBy]);

  if (loading) {
    return (
      <main className="page-container text-white">
        <p>Loading flights...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="page-container text-white">
        <p className="text-red-400">Error: {error}</p>
      </main>
    );
  }

  return (
    <main className="page-container text-white">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="mb-2 text-3xl font-bold">My Flights</h1>
          <p className="text-slate-400">Open a flight to see everything about it, edit it or delete it.</p>
        </div>

        {flights.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:flex">
            <Link href="/import" className={csvButtonClass}>
              Import CSV
            </Link>
            <button
              type="button"
              onClick={() => downloadCsv(filteredFlights.length > 0 ? filteredFlights : flights)}
              className={csvButtonClass}
            >
              Export CSV
            </button>
          </div>
        )}
      </div>

      {flights.length === 0 ? (
        <div className="glass-card p-8">
          <p className="mb-4 text-slate-300">You have no flights yet.</p>
          <Link href="/add-flight" className="font-semibold text-sky-300 hover:text-sky-200">
            Add your first flight
          </Link>
          <span className="text-slate-400"> or </span>
          <Link href="/import" className="font-semibold text-sky-300 hover:text-sky-200">
            import many from a CSV file
          </Link>
        </div>
      ) : (
        <>
          <div className="mb-6 grid gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 sm:grid-cols-2 lg:grid-cols-4">
            <input
              type="search"
              aria-label="Search flights"
              placeholder="Search flights..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full appearance-none rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400/50 focus:outline-none focus:ring-1 focus:ring-sky-400/30"
            />

            <select
              aria-label="Filter by airline"
              value={airlineFilter}
              onChange={(e) => setAirlineFilter(e.target.value)}
              className="select-field"
            >
              <option value="all">All airlines</option>
              {uniqueValues(flights.map((flight) => flight.airline_name)).map((airline) => (
                <option key={airline} value={airline}>
                  {airline}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by aircraft"
              value={aircraftFilter}
              onChange={(e) => setAircraftFilter(e.target.value)}
              className="select-field"
            >
              <option value="all">All aircraft</option>
              {uniqueValues(flights.map((flight) => flight.aircraft_type)).map((aircraft) => (
                <option key={aircraft} value={aircraft}>
                  {aircraft}
                </option>
              ))}
            </select>

            <select
              aria-label="Sort flights"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="select-field"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="most_miles">Most miles</option>
              <option value="least_miles">Least miles</option>
              <option value="longest">Longest duration</option>
              <option value="shortest">Shortest duration</option>
            </select>
          </div>

          <p className="mb-4 text-sm text-slate-400">
            Showing {filteredFlights.length} of {flights.length} flights
          </p>

          {filteredFlights.length === 0 ? (
            <div className="glass-card p-8 text-slate-300">No flights match your search and filters.</div>
          ) : (
            <ul className="space-y-3">
              {filteredFlights.map((flight) => (
                <li key={flight.id}>
                  <FlightCard flight={flight} />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </main>
  );
}
