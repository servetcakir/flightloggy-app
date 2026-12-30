"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Flag, Plane } from "lucide-react";
import { BadgeIcon } from "@/components/badges";
import { PlacePage } from "@/components/place-page";
import { formatMiles } from "@/lib/flight-format";
import { countryName, summarize } from "@/lib/places";
import { countriesByAirport } from "@/lib/supabase/flights";
import { buildTimeline, type TimelineEntry } from "@/lib/timeline";
import { useMyFlights } from "@/lib/use-my-flights";

const AT_ONCE = 100;

function dayAndMonth(date: string | null) {
  if (!date) return "No date";

  return new Date(`${date}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function Entry({ entry }: { entry: TimelineEntry }) {
  const { flight, isFirst, newCountries, badges } = entry;
  const special = isFirst || newCountries.length > 0 || badges.length > 0;

  return (
    <li className="relative pb-6 pl-8 last:pb-0">
      <span
        aria-hidden
        className={`absolute top-1.5 rounded-full ring-4 ring-slate-950 ${
          special ? "-left-[7px] h-3.5 w-3.5 bg-sky-400" : "-left-1 h-2 w-2 bg-slate-500"
        }`}
      />
      <Link href={`/flights/${flight.id}`} className="group flex flex-wrap items-baseline gap-x-4 gap-y-0.5">
        <span className="w-14 shrink-0 text-sm tabular-nums text-slate-400">{dayAndMonth(flight.flight_date)}</span>
        <span className="font-semibold text-white group-hover:text-sky-300">
          {flight.departure_airport || "—"} to {flight.arrival_airport || "—"}
        </span>
        <span className="text-sm text-slate-400">
          {[flight.airline_name, flight.flight_number].filter(Boolean).join(" ")}
        </span>
      </Link>

      {special && (
        <ul className="mt-2 space-y-1.5 text-sm text-slate-200 sm:ml-[4.5rem]">
          {isFirst && (
            <li className="flex items-center gap-2">
              <Plane className="h-5 w-5 shrink-0 text-sky-300" aria-hidden />
              The first flight in your logbook
            </li>
          )}
          {newCountries.map((country) => (
            <li key={country} className="flex items-center gap-2">
              <Flag className="h-5 w-5 shrink-0 text-sky-300" aria-hidden />
              New country: {countryName(country)}
            </li>
          ))}
          {badges.map((badge) => (
            <li key={badge.id} className="flex items-center gap-2">
              <BadgeIcon badge={badge} />
              Earned {badge.title}
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

export default function TimelinePage() {
  const { flights, airports, loading, error } = useMyFlights();
  const [limit, setLimit] = useState(AT_ONCE);
  const years = useMemo(() => buildTimeline(flights, countriesByAirport(airports)), [flights, airports]);

  let left = limit;
  const shown = years.flatMap(({ year, entries }) => {
    const part = entries.slice(0, Math.max(0, left));
    left -= part.length;
    return part.length > 0 ? [{ year, part, all: entries }] : [];
  });

  return (
    <PlacePage loading={loading} error={error}>
      <h1 className="text-3xl font-bold">Timeline</h1>
      <p className="mt-2 text-slate-400">Every flight you logged, and what was new on it.</p>

      {flights.length === 0 ? (
        <div className="glass-card mt-8 p-8">
          <p className="text-slate-300">Your timeline starts with your first flight.</p>
          <Link href="/add-flight" className="mt-3 inline-block font-semibold text-sky-300 hover:text-sky-200">
            Add a flight
          </Link>
        </div>
      ) : (
        shown.map(({ year, part, all }) => (
          <section key={year ?? "none"} className="mt-10 grid gap-x-10 gap-y-5 md:grid-cols-[9rem_minmax(0,1fr)]">
            <div className="self-start md:sticky md:top-24">
              <h2 className="text-3xl font-bold tabular-nums">{year ?? "No date"}</h2>
              <p className="mt-1 text-sm text-slate-400">
                {all.length.toLocaleString("en-US")} {all.length === 1 ? "flight" : "flights"}
                <br />
                {formatMiles(summarize(all.map((entry) => entry.flight)).miles)}
              </p>
            </div>
            <ol className="ml-2 border-l border-white/15 md:mt-2">
              {part.map((entry) => (
                <Entry key={entry.flight.id} entry={entry} />
              ))}
            </ol>
          </section>
        ))
      )}

      {flights.length > limit && (
        <button
          type="button"
          onClick={() => setLimit(limit + AT_ONCE)}
          className="mt-10 rounded-xl border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
        >
          Show older flights
        </button>
      )}
    </PlacePage>
  );
}
