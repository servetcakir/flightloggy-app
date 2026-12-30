import Link from "next/link";
import { getAirlineLogoPathFromName } from "@/lib/data/airlines";
import { arrivalDayOffset } from "@/lib/duration";
import { formatDate, formatDuration, formatMiles, formatTime } from "@/lib/flight-format";
import { airlineHref, airportHref } from "@/lib/places";
import type { Airport } from "@/lib/supabase/flights";
import { getCabinClassLabel, type Flight } from "@/lib/types/flight";

function End({
  code,
  airport,
  time,
  days = 0,
  right = false,
}: {
  code: string | null;
  airport?: Airport;
  time: string | null;
  days?: number;
  right?: boolean;
}) {
  return (
    <div className={`min-w-0 ${right ? "text-right" : ""}`}>
      <p className="text-4xl font-bold tracking-tight text-white sm:text-6xl">
        {code ? (
          <Link href={airportHref(code)} className="transition hover:text-sky-300">
            {code}
          </Link>
        ) : (
          "—"
        )}
      </p>
      <p className="mt-2 text-xl font-semibold tabular-nums text-white">
        {formatTime(time)}
        {days !== 0 && (
          <span className="ml-2 text-sm font-normal text-slate-400">
            {days > 0 ? "+" : "−"}
            {Math.abs(days)} {Math.abs(days) === 1 ? "day" : "days"}
          </span>
        )}
      </p>
      {airport && <p className="mt-1 text-sm leading-snug text-slate-400">{airport.airport_name}</p>}
    </div>
  );
}

/** Everything about one flight, laid out like a boarding pass. */
export function BoardingPass({ flight, airports }: { flight: Flight; airports: Airport[] }) {
  const from = airports.find((airport) => airport.iata_code === flight.departure_airport);
  const to = airports.find((airport) => airport.iata_code === flight.arrival_airport);
  const logoPath = getAirlineLogoPathFromName(flight.airline_name);
  const details = [
    { label: "Aircraft", value: flight.aircraft_type },
    { label: "Tail number", value: flight.tail_number },
    { label: "Class", value: getCabinClassLabel(flight.cabin_class) },
    { label: "Seat", value: flight.seat },
  ].filter((item) => item.value);

  return (
    <article className="overflow-hidden rounded-3xl border border-white/10 bg-white/5 shadow-xl">
      <header className="flex flex-wrap items-center justify-between gap-4 p-6 sm:px-8">
        <div className="flex min-w-0 items-center gap-4">
          {logoPath && (
            <img
              src={logoPath}
              alt=""
              className="h-12 w-12 shrink-0 rounded-xl bg-white object-contain p-1.5"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          )}
          <div className="min-w-0">
            <h1 className="text-xl font-bold text-white">{flight.flight_number || "No flight number"}</h1>
            {flight.airline_name ? (
              <Link href={airlineHref(flight.airline_name)} className="text-sm text-sky-300 hover:text-sky-200">
                {flight.airline_name}
              </Link>
            ) : (
              <p className="text-sm text-slate-400">Unknown airline</p>
            )}
          </div>
        </div>
        <p className="text-lg font-semibold text-white">{formatDate(flight.flight_date)}</p>
      </header>

      <div className="grid grid-cols-2 gap-x-6 gap-y-6 px-6 pb-8 pt-2 sm:grid-cols-[minmax(0,1fr)_minmax(8rem,1fr)_minmax(0,1fr)] sm:px-8">
        <End code={flight.departure_airport} airport={from} time={flight.departure_time} />
        <div className="order-last col-span-2 text-center text-sm text-slate-300 sm:order-none sm:col-span-1 sm:pt-4">
          <p>{formatDuration(flight.duration_minutes)}</p>
          <div className="my-2 h-px bg-gradient-to-r from-sky-400/20 via-sky-400 to-sky-400/20" />
          <p>{formatMiles(flight.distance_miles)}</p>
        </div>
        <End
          code={flight.arrival_airport}
          airport={to}
          time={flight.arrival_time}
          days={arrivalDayOffset(
            flight.flight_date,
            flight.departure_time,
            flight.duration_minutes,
            from?.timezone ?? null,
            to?.timezone ?? null
          )}
          right
        />
      </div>

      {details.length > 0 && (
        <dl className="flex flex-wrap gap-x-12 gap-y-5 border-t border-dashed border-white/20 p-6 sm:px-8">
          {details.map((item) => (
            <div key={item.label}>
              <dt className="text-sm text-slate-400">{item.label}</dt>
              <dd className="mt-0.5 text-lg font-semibold text-white">{item.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </article>
  );
}
