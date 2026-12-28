"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Building2, Clock, Globe2, MapPin, Plane, Plus, Route } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { MapWrapper } from "@/components/map-wrapper";

type Flight = {
  id: number;
  flight_number: string | null;
  flight_date: string | null;
  airline_name: string | null;
  departure_airport: string | null;
  arrival_airport: string | null;
  aircraft_type: string | null;
  distance_miles: number | null;
  duration_minutes: number | null;
  departure_country?: string | null;
  arrival_country?: string | null;
};

function getAirlineCode(flightNumber: string | null) {
  if (!flightNumber) return null;

  const match = flightNumber.toUpperCase().match(/^[A-Z0-9]{2}/);

  return match ? match[0] : null;
}

function getAirlineLogoPath(flightNumber: string | null) {
  const code = getAirlineCode(flightNumber);

  if (!code) return null;

  return `/airlines/${code}.png`;
}

function formatDate(date: string | null) {
  if (!date) return "No date";

  const [year, month, day] = date.split("-");

  return `${month}/${day}/${year}`;
}

export default function DashboardPage() {
  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [visitedCountries, setVisitedCountries] = useState<string[]>([]);
  const [displayName, setDisplayName] = useState("");

  useEffect(() => {
    async function fetchFlights() {
      const supabase = createClient();

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();
      
      if (userError || !user) {
        setError("You must be logged in to view your dashboard.");
        setLoading(false);
        return;
      }

      setDisplayName(
        user.user_metadata?.display_name ||
          user.email?.split("@")[0] ||
          "there"
      );
      
      const { data, error } = await supabase
        .from("flights")
        .select("*")
        .eq("user_id", user.id)
        .order("flight_date", { ascending: false });

      if (error) {
        setError(error.message);
      } else {
        setFlights(data || []);

        const airportCodes = Array.from(
          new Set(
            (data || [])
              .flatMap((flight) => [
                flight.departure_airport,
                flight.arrival_airport,
              ])
              .filter(Boolean)
          )
        ) as string[];
        
        if (airportCodes.length > 0) {
          const { data: airportData } = await supabase
            .from("airports")
            .select("iata_code, country")
            .in("iata_code", airportCodes);
        
          const countries = Array.from(
            new Set((airportData || []).map((airport) => airport.country).filter(Boolean))
          ) as string[];
        
          setVisitedCountries(countries);
        }

      }

      setLoading(false);
    }

    fetchFlights();
  }, []);

  const totalFlights = flights.length;

  const totalMiles = flights.reduce(
    (sum, flight) => sum + Number(flight.distance_miles || 0),
    0
  );

  const totalDurationMinutes = flights.reduce(
    (sum, flight) => sum + Number(flight.duration_minutes || 0),
    0
  );

  const uniqueAirports = new Set(
    flights.flatMap((flight) => [
      flight.departure_airport,
      flight.arrival_airport,
    ]).filter(Boolean)
  );

  const uniqueAirlines = new Set(
    flights.map((flight) => flight.airline_name).filter(Boolean)
  );

  const stats = [
    {
      label: "Total Flights",
      value: totalFlights.toLocaleString(),
      icon: Plane,
      color: "text-sky-300",
    },
    {
      label: "Flight Hours",
      value: (totalDurationMinutes / 60).toFixed(1),
      icon: Clock,
      color: "text-cyan-300",
    },
    {
      label: "Miles Flown",
      value: Math.round(totalMiles).toLocaleString(),
      icon: Route,
      color: "text-blue-300",
    },
    {
      label: "Airports",
      value: uniqueAirports.size.toLocaleString(),
      icon: MapPin,
      color: "text-indigo-300",
    },
    {
      label: "Airlines",
      value: uniqueAirlines.size.toLocaleString(),
      icon: Building2,
      color: "text-cyan-300",
    },
    {
      label: "Countries",
      value: visitedCountries.length.toLocaleString(),
      icon: Globe2,
      color: "text-emerald-300",
    },
  ];

  const recentFlights = flights.slice(0, 5);

  return (
    <main className="page-container">
      <div className="mb-8">
        <h1 className="mb-2 text-3xl font-bold text-white">Dashboard</h1>
        <p className="text-slate-400">
          Welcome back, {displayName}. Here&apos;s an overview of your flying activity.
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-300">
          Error: {error}
        </div>
      )}

        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="glass-card p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="stat-label">{stat.label}</span>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </div>
            <p className="stat-value">{loading ? "..." : stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="glass-card lg:col-span-2">
          <div className="border-b border-white/10 px-6 py-4">
            <h2 className="font-semibold text-white">Recent Flights</h2>
          </div>

          {loading ? (
            <div className="px-6 py-12 text-slate-400">Loading flights...</div>
          ) : recentFlights.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-500/10 ring-1 ring-sky-400/20">
                <Plane className="h-6 w-6 text-sky-300" />
              </div>
              <p className="mb-1 font-medium text-white">No flights yet</p>
              <p className="mb-6 max-w-sm text-sm text-slate-400">
                Your most recent trips will show up here once you start logging.
              </p>
              <Link
                href="/add-flight"
                className="inline-flex items-center gap-2 rounded-lg bg-sky-500/20 px-4 py-2 text-sm font-medium text-sky-300 ring-1 ring-sky-400/30 transition-all hover:bg-sky-500/30"
              >
                <Plus className="h-4 w-4" />
                Add your first flight
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-white/10">
              {recentFlights.map((flight) => (
                <div
                  key={flight.id}
                  className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                  <div className="flex items-center gap-3">
  {getAirlineLogoPath(flight.flight_number) && (
    <img
      src={getAirlineLogoPath(flight.flight_number) || ""}
      alt={flight.airline_name || "Airline logo"}
      className="h-8 w-8 rounded bg-white object-contain p-1"
      onError={(e) => {
        e.currentTarget.style.display = "none";
      }}
    />
  )}

  <div>
    <p className="font-semibold text-white">
      {flight.flight_number || "Unknown flight"}
    </p>
    <p className="text-sm text-slate-400">
      {flight.airline_name || "Unknown airline"} ·{" "}
      {flight.departure_airport || "—"} → {flight.arrival_airport || "—"}
    </p>
  </div>
</div>
                    
                  </div>

                  <div className="text-left text-sm text-slate-300 sm:text-right">
                    <p>{formatDate(flight.flight_date)}</p>
                    <p className="text-slate-400">
                      {flight.distance_miles
                        ? `${Math.round(
                            Number(flight.distance_miles)
                          ).toLocaleString()} mi`
                        : "No miles"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-card">
          <div className="border-b border-white/10 px-6 py-4">
            <h2 className="font-semibold text-white">Flight Network</h2>
            <p className="mt-1 text-xs text-slate-400">
              Visualize your routes around the world.
            </p>
          </div>

          <div className="p-4">
            <div className="h-[320px] overflow-hidden rounded-xl border border-white/10">
            <MapWrapper compact />
            </div>
            <Link
  href="/map"
  className="mt-3 block rounded-xl border border-sky-400/20 bg-sky-500/10 px-4 py-2 text-center text-sm font-medium text-sky-300 transition hover:bg-sky-500/20"
>
  Open Full Map
</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
