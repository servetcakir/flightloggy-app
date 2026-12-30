import Link from "next/link";
import { ChevronRight, Plane } from "lucide-react";
import { getAirlineLogoPath } from "@/lib/data/airlines";
import { formatDate, formatDuration, formatMiles, formatTime } from "@/lib/flight-format";
import type { Flight } from "@/lib/types/flight";

function AirportEnd({ code, time, align }: { code: string | null; time: string | null; align?: string }) {
  return (
    <span className={`shrink-0 ${align ?? ""}`}>
      <span className="block text-xl font-bold leading-tight text-white">{code || "—"}</span>
      <span className="block text-xs text-slate-400">{formatTime(time)}</span>
    </span>
  );
}

export function FlightCard({ flight }: { flight: Flight }) {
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
