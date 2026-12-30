"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo } from "react";
import { RecapCard } from "@/components/recap-card";
import { flightYears } from "@/lib/periods";
import { yearRecap } from "@/lib/recap";
import { useMyFlights } from "@/lib/use-my-flights";

function YearRecap() {
  const { flights, airports, loading, error } = useMyFlights();
  const asked = useSearchParams().get("year");

  const years = flightYears(flights);
  const year = years.find((item) => item === asked) ?? years[0];
  const recap = useMemo(() => (year ? yearRecap(flights, airports, year) : null), [flights, airports, year]);

  if (loading) return <p>Loading your flights...</p>;
  if (error) {
    return <p className="rounded-xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-300">{error}</p>;
  }
  if (!recap) {
    return (
      <div className="glass-card p-8">
        <p className="text-slate-300">Your year shows here once you have a flight with a date.</p>
        <Link href="/add-flight" className="mt-3 inline-block font-semibold text-sky-300 hover:text-sky-200">
          Add a flight
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl font-bold">Your {year} in flight</h1>
        {years.length > 1 && (
          <select
            aria-label="Year"
            value={year}
            onChange={(e) => window.history.replaceState(null, "", `/recap?year=${e.target.value}`)}
            className="select-field sm:w-44"
          >
            {years.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        )}
      </div>
      <RecapCard key={year} recap={recap} />
    </>
  );
}

export default function RecapPage() {
  return (
    <main className="page-container text-white">
      <Link href="/stats" className="mb-6 inline-block text-sm font-semibold text-sky-300 hover:text-sky-200">
        Back to stats
      </Link>
      <Suspense fallback={<p>Loading your flights...</p>}>
        <YearRecap />
      </Suspense>
    </main>
  );
}
