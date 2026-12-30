"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BadgeLibrary } from "@/components/badge-library";
import { Passport } from "@/components/passport";
import { PeriodChart } from "@/components/period-chart";
import { getTravelerRank } from "@/components/traveler-rank";
import type { Achievement } from "@/lib/achievements";
import type { AircraftDrawing } from "@/lib/aircraft-drawing";
import type { AircraftSpec } from "@/lib/data/aircraft-specs";
import type { Period } from "@/lib/periods";
import { createClient } from "@/lib/supabase/client";

/** Takes people who are logged in to their own dashboard. */
export function DashboardRedirect() {
  const router = useRouter();

  useEffect(() => {
    createClient()
      .auth.getUser()
      .then(({ data: { user } }) => user && router.push("/dashboard"));
  }, [router]);

  return null;
}

export type ShownAircraft = {
  spec: AircraftSpec;
  drawing: AircraftDrawing;
  /** The width of the drawing in percent, where 100 is the longest aircraft. */
  width: number;
};

export function AircraftPicker({ aircraft }: { aircraft: ShownAircraft[] }) {
  const [name, setName] = useState(aircraft[0].spec.name);
  const { spec, drawing, width } = aircraft.find((item) => item.spec.name === name) ?? aircraft[0];
  const facts = [
    ["Capacity", spec.capacity],
    ["Range", spec.range],
    ["Cruise speed", spec.cruiseSpeed],
    ["First flight", spec.firstFlight],
  ];

  return (
    <div>
      {/* As high as the tallest one, so the page does not move when another is picked. */}
      <div className="flex aspect-[3/1] items-end justify-center border-b border-sky-200/30">
        <img
          key={drawing.src}
          {...drawing}
          alt={`${spec.name}, seen from the side`}
          className="h-auto duration-500 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-left-8"
          style={{ width: `${width}%` }}
        />
      </div>

      <div role="group" aria-label="Aircraft" className="mt-6 flex flex-wrap gap-2">
        {aircraft.map((item) => (
          <button
            key={item.spec.name}
            type="button"
            aria-pressed={item.spec.name === name}
            onClick={() => setName(item.spec.name)}
            className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
              item.spec.name === name
                ? "bg-sky-500 text-slate-950"
                : "bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
            }`}
          >
            {item.spec.name}
          </button>
        ))}
      </div>

      <div aria-live="polite" className="mt-8 grid gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <p className="max-w-prose leading-relaxed text-slate-300 lg:min-h-20">{spec.funFact}</p>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-slate-400">{label}</dt>
              <dd className="mt-0.5 font-medium text-white">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

type SamplePassportProps = {
  totals: { label: string; value: number }[];
  achievements: Achievement[];
};

export function SamplePassport({ totals, achievements }: SamplePassportProps) {
  const [open, setOpen] = useState(false);
  const rank = getTravelerRank(totals[0].value);
  const RankIcon = rank.icon;

  return (
    <>
      <Passport
        name="Sample Traveler"
        photo={<span className="text-4xl font-bold text-sky-300">ST</span>}
        rank={
          <span className={`inline-flex items-center gap-2 ${rank.color}`}>
            <RankIcon className="h-4 w-4" />
            {rank.name}
          </span>
        }
        memberSince="January 2022"
        totals={totals}
        achievements={achievements}
        onShowAll={() => setOpen(true)}
      />
      {open && <BadgeLibrary achievements={achievements} onClose={() => setOpen(false)} />}
    </>
  );
}

/** Flights per year. A click on a year shows its months. */
export function SampleYears({ years, months }: { years: Period[]; months: Record<string, Period[]> }) {
  const [year, setYear] = useState<string | null>(null);

  return (
    <div>
      {year ? (
        <PeriodChart key={year} periods={months[year]} />
      ) : (
        <PeriodChart periods={years} per="year" onPick={setYear} />
      )}
      <p className="mt-3 min-h-6 text-sm text-slate-400">
        {year ? (
          <>
            This is {year}.{" "}
            <button
              type="button"
              onClick={() => setYear(null)}
              className="font-semibold text-sky-300 hover:text-sky-200"
            >
              Back to all years
            </button>
          </>
        ) : (
          "Pick a year to see its months."
        )}
      </p>
    </div>
  );
}
