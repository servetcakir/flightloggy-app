"use client";

import { useState } from "react";
import { niceMaximum, type Period } from "@/lib/periods";

const measures = [
  { key: "flights", label: "Flights" },
  { key: "miles", label: "Miles" },
] as const;

const count = (value: number) => value.toLocaleString("en-US");

type PeriodChartProps = {
  periods: Period[];
  /** Makes each column a button, for example to open that year. */
  onPick?: (key: string) => void;
  note?: string;
  per?: "year" | "month";
};

/** Columns of flights or miles per year or month. */
export function PeriodChart({ periods, onPick, note, per = "month" }: PeriodChartProps) {
  const [measure, setMeasure] = useState<"flights" | "miles">("flights");
  const top = niceMaximum(Math.max(0, ...periods.map((period) => period[measure])));
  // Labels are left out evenly when there are too many to fit.
  const wideStep = Math.ceil(periods.length / 14);
  const narrowStep = Math.ceil(periods.length / 6);

  return (
    <section className="glass-card p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-semibold text-white">
          {measure === "flights" ? "Flights" : "Miles"} per {per}
        </h2>
        <div role="group" aria-label="Show" className="flex rounded-lg border border-white/10 p-0.5">
          {measures.map((item) => (
            <button
              key={item.key}
              type="button"
              aria-pressed={measure === item.key}
              onClick={() => setMeasure(item.key)}
              className={`rounded-md px-3 py-1 text-sm font-medium transition ${
                measure === item.key ? "bg-white/15 text-white" : "text-slate-400 hover:text-white"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 flex gap-3">
        <div aria-hidden className="relative h-52 w-12 shrink-0 text-right text-xs tabular-nums text-slate-400">
          {[1, 0.5, 0].map((part) => (
            <span key={part} className="absolute right-0 -translate-y-1/2" style={{ top: `${(1 - part) * 100}%` }}>
              {count(top * part)}
            </span>
          ))}
        </div>

        <div className="min-w-0 flex-1">
          <div className="relative h-52">
            {[0, 50, 100].map((position) => (
              <div key={position} className="absolute inset-x-0 h-px bg-white/10" style={{ top: `${position}%` }} />
            ))}
            <div className="absolute inset-0 flex">
              {periods.map((period, index) => (
                <Column
                  key={period.key}
                  period={period}
                  height={(period[measure] / top) * 100}
                  // Keeps the note inside the chart at both ends.
                  side={index < periods.length / 4 ? "left" : index >= (periods.length * 3) / 4 ? "right" : "middle"}
                  onPick={onPick}
                />
              ))}
            </div>
          </div>
          <div aria-hidden className="mt-2 flex text-xs text-slate-400">
            {periods.map((period, index) => (
              <span key={period.key} className="flex min-w-0 flex-1 justify-center whitespace-nowrap">
                <span
                  className={`${index % narrowStep ? "hidden" : ""} ${index % wideStep ? "sm:hidden" : "sm:inline"}`}
                >
                  {period.label}
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>
      {note && <p className="mt-4 text-sm text-slate-400">{note}</p>}
    </section>
  );
}

function Column({
  period,
  height,
  side,
  onPick,
}: {
  period: Period;
  height: number;
  side: "left" | "middle" | "right";
  onPick?: (key: string) => void;
}) {
  const summary = `${count(period.flights)} ${period.flights === 1 ? "flight" : "flights"}, ${count(period.miles)} miles`;
  const place = { left: "left-0", middle: "left-1/2 -translate-x-1/2", right: "right-0" }[side];
  const empty = period.flights === 0;

  return (
    <button
      type="button"
      aria-label={`${period.name}: ${summary}${onPick && !empty ? ". Show this year" : ""}`}
      onClick={() => !empty && onPick?.(period.key)}
      className={`group relative flex h-full min-w-0 flex-1 items-end justify-center px-px outline-none ${
        onPick && !empty ? "cursor-pointer" : "cursor-default"
      }`}
    >
      <span
        className="w-full max-w-6 rounded-t bg-sky-500 transition-colors group-hover:bg-sky-300 group-focus-visible:bg-sky-300"
        style={{ height: `${height}%` }}
      />
      <span
        aria-hidden
        className={`pointer-events-none absolute bottom-full z-10 mb-1 hidden whitespace-nowrap rounded-lg border border-white/15 bg-slate-900 px-3 py-2 text-left text-sm shadow-xl group-hover:block group-focus-visible:block ${place}`}
      >
        <span className="block font-semibold text-white">{period.name}</span>
        <span className="block text-slate-300">{summary}</span>
      </span>
    </button>
  );
}
