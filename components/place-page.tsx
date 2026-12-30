"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { FlightCard } from "@/components/flight-card";
import type { Flight } from "@/lib/types/flight";

const FIRST_ROWS = 8;
const FIRST_FLIGHTS = 10;

/** The shared frame of the airport and airline pages. */
export function PlacePage({
  loading,
  error,
  children,
}: {
  loading: boolean;
  error: string;
  children: ReactNode;
}) {
  const router = useRouter();

  return (
    <main className="page-container text-white">
      <button
        type="button"
        // A page opened from a shared address has nothing to go back to.
        onClick={() => (window.history.length > 1 ? router.back() : router.push("/flights"))}
        className="mb-6 inline-flex items-center gap-2 text-sm text-sky-300 hover:text-sky-200"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      {loading ? (
        <p>Loading your flights...</p>
      ) : error ? (
        <p className="rounded-xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-300">{error}</p>
      ) : (
        children
      )}
    </main>
  );
}

export function PlaceFacts({ facts }: { facts: { label: string; value: string }[] }) {
  return (
    <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-white/10 pt-6 sm:grid-cols-3 lg:grid-cols-5">
      {facts.map((fact) => (
        <div key={fact.label}>
          <dt className="text-sm text-slate-400">{fact.label}</dt>
          <dd className="mt-0.5 text-lg font-semibold tabular-nums text-white">{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}

type Row = { key: string; label: string; detail?: string | null; count: number; href?: string };

export function PlaceList({ title, rows, empty }: { title: string; rows: Row[]; empty: string }) {
  const [all, setAll] = useState(false);
  const shown = all ? rows : rows.slice(0, FIRST_ROWS);

  return (
    <section className="glass-card p-6">
      <h2 className="font-semibold text-white">{title}</h2>
      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-slate-400">{empty}</p>
      ) : (
        <ul className="mt-3 divide-y divide-white/10">
          {shown.map((row) => (
            <li key={row.key} className="flex items-baseline justify-between gap-4 py-2.5">
              <span className="min-w-0">
                {row.href ? (
                  <Link href={row.href} className="font-medium text-sky-300 hover:text-sky-200">
                    {row.label}
                  </Link>
                ) : (
                  <span className="font-medium text-white">{row.label}</span>
                )}
                {row.detail && <span className="block truncate text-sm text-slate-400">{row.detail}</span>}
              </span>
              <span className="shrink-0 text-sm tabular-nums text-slate-300">
                {row.count.toLocaleString("en-US")} {row.count === 1 ? "flight" : "flights"}
              </span>
            </li>
          ))}
        </ul>
      )}
      {rows.length > FIRST_ROWS && <MoreButton all={all} count={rows.length} onClick={() => setAll(!all)} />}
    </section>
  );
}

export function PlaceFlights({ flights }: { flights: Flight[] }) {
  const [all, setAll] = useState(false);

  return (
    <section className="mt-8">
      <h2 className="mb-4 text-xl font-semibold text-white">Flights</h2>
      <ul className="space-y-3">
        {(all ? flights : flights.slice(0, FIRST_FLIGHTS)).map((flight) => (
          <li key={flight.id}>
            <FlightCard flight={flight} />
          </li>
        ))}
      </ul>
      {flights.length > FIRST_FLIGHTS && (
        <MoreButton all={all} count={flights.length} onClick={() => setAll(!all)} />
      )}
    </section>
  );
}

function MoreButton({ all, count, onClick }: { all: boolean; count: number; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={all}
      className="mt-4 text-sm font-semibold text-sky-300 hover:text-sky-200"
    >
      {all ? "Show fewer" : `Show all ${count.toLocaleString("en-US")}`}
    </button>
  );
}
