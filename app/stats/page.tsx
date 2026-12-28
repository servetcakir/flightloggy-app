"use client";

import { useEffect, useState } from "react";
import { Building2, Clock, MapPin, Plane, Route } from "lucide-react";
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
};

type AirportNameData = {
  iata_code: string;
  airport_name: string;
};

type RankingItem = {
  name: string;
  count: number;
};

function getTopItems(items: string[], limit = 5): RankingItem[] {
  const counts: Record<string, number> = {};

  items.forEach((item) => {
    if (!item) return;
    counts[item] = (counts[item] || 0) + 1;
  });

  return Object.entries(counts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

export default function StatsPage() {
  const [flights, setFlights] = useState<Flight[]>([]);
  const [airportNames, setAirportNames] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchFlights() {
      const supabase = createClient();

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        setError("You must be logged in to view stats.");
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
        const { data: airportsData } = await supabase
          .from("airports")
          .select("iata_code, airport_name")
          .in("iata_code", airportCodes);
      
        const airportMap: Record<string, string> = {};
      
        (airportsData || []).forEach((airport: AirportNameData) => {
          airportMap[airport.iata_code] = airport.airport_name;
        });
      
        setAirportNames(airportMap);
      }
      setLoading(false);
    }

    fetchFlights();
  }, []);
  function formatAirport(code: string | null) {
    if (!code) return "—";
  
    const name = airportNames[code];
  
    if (!name) return code;
  
    return `${name} (${code})`;
  }

  const totalFlights = flights.length;

  const totalMiles = flights.reduce(
    (sum, flight) => sum + Number(flight.distance_miles || 0),
    0
  );

  const totalMinutes = flights.reduce(
    (sum, flight) => sum + Number(flight.duration_minutes || 0),
    0
  );

  const uniqueAirports = new Set(
    flights
      .flatMap((flight) => [flight.departure_airport, flight.arrival_airport])
      .filter(Boolean)
  );

  const uniqueAirlines = new Set(
    flights.map((flight) => flight.airline_name).filter(Boolean)
  );

  const uniqueAircraftTypes = new Set(
    flights.map((flight) => flight.aircraft_type).filter(Boolean)
  );

  const topAirlines = getTopItems(
    flights
      .map((flight) => flight.airline_name || "")
      .filter(Boolean)
  );

  const topAircraft = getTopItems(
    flights
      .map((flight) => flight.aircraft_type || "")
      .filter(Boolean)
  );

  const featuredAircraft = topAircraft
  .map((item) => ({
    ...item,
    spec: aircraftSpecs[item.name],
  }))
  .filter((item) => item.spec)
  .slice(0, 3);

  const topAirports = getTopItems(
    flights
      .flatMap((flight) => [
        flight.departure_airport || "",
        flight.arrival_airport || "",
      ])
      .filter(Boolean)
  ).map((item) => ({
    ...item,
    name: formatAirport(item.name),
  }));

  const topRoutes = getTopItems(
    flights
      .map((flight) => {
        if (!flight.departure_airport || !flight.arrival_airport) return "";
        return `${flight.departure_airport} → ${flight.arrival_airport}`;
      })
      .filter(Boolean)
  ).map((item) => {
    const [from, to] = item.name.split(" → ");
  
    return {
      ...item,
      name: `${formatAirport(from)} → ${formatAirport(to)}`,
    };
  });

  const overviewStats = [
    {
      label: "Total Hours",
      value: loading ? "..." : (totalMinutes / 60).toFixed(1),
      sub: "Logged flight time",
      icon: Clock,
      accent: "from-sky-500/20 to-cyan-500/10",
    },
    {
      label: "Total Miles",
      value: loading ? "..." : Math.round(totalMiles).toLocaleString(),
      sub: "All routes combined",
      icon: Route,
      accent: "from-blue-500/20 to-indigo-500/10",
    },
    {
      label: "Airports Visited",
      value: loading ? "..." : uniqueAirports.size.toLocaleString(),
      sub: "Unique airport codes",
      icon: MapPin,
      accent: "from-indigo-500/20 to-violet-500/10",
    },
    {
      label: "Airlines Flown",
      value: loading ? "..." : uniqueAirlines.size.toLocaleString(),
      sub: "Different carriers",
      icon: Building2,
      accent: "from-cyan-500/20 to-sky-500/10",
    },
    {
      label: "Aircraft Types",
      value: loading ? "..." : uniqueAircraftTypes.size.toLocaleString(),
      sub: "Unique aircraft entries",
      icon: Plane,
      accent: "from-teal-500/20 to-emerald-500/10",
    },
    {
      label: "Total Flights",
      value: loading ? "..." : totalFlights.toLocaleString(),
      sub: "Logged entries",
      icon: Plane,
      accent: "from-sky-500/20 to-blue-500/10",
    },
  ];

  function RankingCard({
    title,
    subtitle,
    items,
  }: {
    title: string;
    subtitle: string;
    items: RankingItem[];
  }) {
    return (
      <div className="glass-card">
        <div className="border-b border-white/10 px-6 py-4">
          <h2 className="font-semibold text-white">{title}</h2>
          <p className="text-sm text-slate-400">{subtitle}</p>
        </div>

        {items.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-slate-400">
            No data yet.
          </div>
        ) : (
          <div className="divide-y divide-white/10">
            {items.map((item, index) => (
              <div
                key={item.name}
                className="flex items-center justify-between px-6 py-4"
              >
                <div className="flex items-center gap-4">
  {title === "Top Airlines" && getAirlineLogoPathFromName(item.name) && (
    <img
      src={getAirlineLogoPathFromName(item.name) || ""}
      alt={`${item.name} logo`}
      className="h-10 w-10 rounded bg-white object-contain p-1"
      onError={(e) => {
        e.currentTarget.style.display = "none";
      }}
    />
  )}

  <div>
    <p className="font-medium text-white">
      {index + 1}. {item.name}
    </p>

    <p className="text-sm text-slate-400">
      {item.count} {item.count === 1 ? "flight" : "flights"}
    </p>
  </div>
</div>

                <div className="rounded-full bg-sky-500/10 px-3 py-1 text-sm font-semibold text-sky-300 ring-1 ring-sky-400/20">
                  {item.count}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <main className="page-container">
      <div className="mb-8">
        <h1 className="mb-2 text-3xl font-bold text-white">Stats</h1>
        <p className="text-slate-400">
          Totals and trends from your personal flight log.
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-300">
          Error: {error}
        </div>
      )}

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {overviewStats.map((stat) => (
          <div
            key={stat.label}
            className={`glass-card overflow-hidden bg-gradient-to-br ${stat.accent}`}
          >
            <div className="p-5">
              <div className="mb-4 flex items-center justify-between">
                <span className="stat-label">{stat.label}</span>
                <stat.icon className="h-5 w-5 text-sky-300" />
              </div>
              <p className="stat-value">{stat.value}</p>
              <p className="mt-1 text-xs text-slate-500">{stat.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="glass-card p-8 text-slate-400">Loading stats...</div>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <RankingCard
              title="Top Airlines"
              subtitle="Your most used airlines"
              items={topAirlines}
            />
      
            <RankingCard
              title="Top Aircraft Types"
              subtitle="Aircraft types you have flown most"
              items={topAircraft}
            />
      
            <RankingCard
              title="Top Airports"
              subtitle="Most common departure and arrival airports"
              items={topAirports}
            />
      
            <RankingCard
              title="Top Routes"
              subtitle="Routes you have flown most often"
              items={topRoutes}
            />
          </div>
      
          {featuredAircraft.length > 0 && (
            <div className="glass-card p-6">
              <div className="mb-5">
                <h2 className="text-xl font-semibold text-white">
                  Aircraft Information
                </h2>
                <p className="text-sm text-slate-400">
                  Learn more about the aircraft types you have flown most.
                </p>
              </div>
      
              <div className="grid gap-4 lg:grid-cols-3">
                {featuredAircraft.map((item) => (
                  <div
                    key={item.name}
                    className="rounded-2xl border border-white/10 bg-white/5 p-5"
                  >
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm text-sky-300">
                          {item.count} {item.count === 1 ? "flight" : "flights"}
                        </p>
                        <h3 className="text-lg font-bold text-white">
                          {item.spec.name}
                        </h3>
                      </div>
      
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-500/10 ring-1 ring-sky-400/20">
                        <Plane className="h-5 w-5 text-sky-300" />
                      </div>
                    </div>
      
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between gap-4">
                        <span className="text-slate-400">Capacity</span>
                        <span className="text-right text-slate-200">
                          {item.spec.capacity}
                        </span>
                      </div>
      
                      <div className="flex justify-between gap-4">
                        <span className="text-slate-400">Range</span>
                        <span className="text-right text-slate-200">
                          {item.spec.range}
                        </span>
                      </div>
      
                      <div className="flex justify-between gap-4">
                        <span className="text-slate-400">Cruise</span>
                        <span className="text-right text-slate-200">
                          {item.spec.cruiseSpeed}
                        </span>
                      </div>
      
                      <div className="flex justify-between gap-4">
                        <span className="text-slate-400">Ceiling</span>
                        <span className="text-right text-slate-200">
                          {item.spec.ceiling}
                        </span>
                      </div>
      
                      <div className="flex justify-between gap-4">
                        <span className="text-slate-400">First Flight</span>
                        <span className="text-right text-slate-200">
                          {item.spec.firstFlight}
                        </span>
                      </div>
                    </div>
      
                    <div className="mt-5 rounded-xl border border-sky-400/10 bg-sky-500/5 p-4">
                      <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-sky-300">
                        Fun Fact
                      </p>
                      <p className="text-sm leading-relaxed text-slate-300">
                        {item.spec.funFact}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )} 
    </main>
  );
}
