"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, FileUp } from "lucide-react";
import { flightsToCsv, formatDate } from "@/lib/flight-format";
import {
  planImport,
  readFlights,
  type ImportAirport,
  type NewFlight,
  type Problem,
} from "@/lib/flight-import";
import { createClient } from "@/lib/supabase/client";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const SAVE_AT_ONCE = 500;
const PAGE_SIZE = 1000; // The most rows Supabase returns for one request.
const PREVIEW_ROWS = 50;

type Plan = {
  fileName: string;
  ready: NewFlight[];
  duplicates: number;
  problems: Problem[];
};

const exampleCsv = flightsToCsv([
  {
    id: "example",
    flight_number: "TK180",
    flight_date: "2026-12-15",
    airline_name: "Turkish Airlines",
    departure_airport: "IST",
    arrival_airport: "DFW",
    departure_time: "09:00",
    arrival_time: "13:00",
    duration_minutes: null,
    distance_miles: null,
    aircraft_type: "Boeing 787-9",
    notes: "An example. Replace it with your own flights.",
    seat: "12A",
    cabin_class: "economy",
    tail_number: "TC-LGA",
  },
]);

const countFlights = (count: number) => `${count.toLocaleString("en-US")} ${count === 1 ? "flight" : "flights"}`;

/** UTF-8 when the file is valid UTF-8, else the encoding Excel uses in Turkey and Western Europe. */
async function readText(file: File) {
  const bytes = await file.arrayBuffer();

  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("windows-1254").decode(bytes);
  }
}

async function buildPlan(file: File): Promise<Plan> {
  if (file.size > MAX_FILE_SIZE) throw new Error("This file is larger than 5 MB. Split it into smaller files.");

  const { drafts, problems, fileError } = readFlights(await readText(file));

  if (fileError) throw new Error(fileError);
  if (drafts.length === 0 && problems.length === 0) throw new Error("This file has no flights in it.");

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("You must be logged in to import flights.");

  const saved = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from("flights")
      .select("flight_number, flight_date, departure_airport, arrival_airport")
      .eq("user_id", user.id)
      .order("id")
      .range(from, from + PAGE_SIZE - 1);

    if (error) throw new Error(error.message);
    saved.push(...data);
    if (data.length < PAGE_SIZE) break;
  }

  const codes = Array.from(
    new Set(drafts.flatMap(({ flight }) => [flight.departure_airport, flight.arrival_airport]))
  ).filter((code) => /^[A-Z0-9]{3}$/.test(code ?? ""));
  const airports: ImportAirport[] = [];
  for (let i = 0; i < codes.length; i += 200) {
    const { data, error } = await supabase
      .from("airports")
      .select("iata_code, latitude, longitude, timezone")
      .in("iata_code", codes.slice(i, i + 200));

    if (error) throw new Error(error.message);
    airports.push(...data);
  }

  const plan = planImport(drafts, airports, saved);

  return {
    fileName: file.name,
    ready: plan.ready,
    duplicates: plan.duplicates,
    problems: [...problems, ...plan.problems].sort((a, b) => a.row - b.row),
  };
}

export default function ImportPage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [busy, setBusy] = useState<"reading" | "saving" | null>(null);
  const [error, setError] = useState("");
  const [savedCount, setSavedCount] = useState<number | null>(null);

  async function chooseFile(file: File | undefined) {
    if (!file) return;

    setBusy("reading");
    setError("");
    setPlan(null);
    setSavedCount(null);

    try {
      setPlan(await buildPlan(file));
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "This file could not be read.");
    } finally {
      setBusy(null);
      // Lets the person choose the same file again after correcting it.
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function saveFlights() {
    if (!plan) return;

    setBusy("saving");
    setError("");

    let saved = 0;

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) throw new Error("You must be logged in to import flights.");

      for (let i = 0; i < plan.ready.length; i += SAVE_AT_ONCE) {
        const part = plan.ready.slice(i, i + SAVE_AT_ONCE);
        const { error } = await supabase
          .from("flights")
          .insert(part.map((flight) => ({ ...flight, user_id: user.id })));

        if (error) throw new Error(error.message);
        saved += part.length;
      }

      setSavedCount(saved);
    } catch (problem) {
      const reason = problem instanceof Error ? problem.message : "The connection was lost.";

      setError(
        `${reason} ${countFlights(saved)} saved before this. Choose the file again to continue: saved flights are skipped.`
      );
    } finally {
      setPlan(null);
      setBusy(null);
    }
  }

  function downloadExample() {
    const url = URL.createObjectURL(new Blob([exampleCsv], { type: "text/csv;charset=utf-8;" }));
    const link = document.createElement("a");

    link.href = url;
    link.download = "flightloggy-example.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="page-container text-white">
      <Link
        href="/flights"
        className="mb-6 inline-flex items-center gap-2 text-sm text-sky-300 hover:text-sky-200"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to flights
      </Link>

      <div className="mb-8">
        <h1 className="mb-2 text-3xl font-bold">Import flights</h1>
        <p className="max-w-2xl text-slate-400">
          Add many flights at once from a CSV file. You see what will be added before anything is saved.
        </p>
      </div>

      <div className="glass-card p-6">
        <div className="flex flex-wrap items-center gap-4">
          <label
            className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition focus-within:ring-2 focus-within:ring-sky-300 ${
              plan
                ? "border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                : "bg-sky-500 text-slate-950 hover:bg-sky-400"
            } ${busy ? "pointer-events-none opacity-60" : ""}`}
          >
            <FileUp className="h-4 w-4" />
            {busy === "reading" ? "Reading..." : plan ? "Choose another file" : "Choose a CSV file"}
            <input
              ref={inputRef}
              type="file"
              accept=".csv,text/csv"
              disabled={busy !== null}
              onChange={(e) => chooseFile(e.target.files?.[0])}
              className="sr-only"
            />
          </label>
          {plan && <span className="min-w-0 truncate text-sm text-slate-400">{plan.fileName}</span>}
        </div>

        <p className="mt-5 max-w-2xl text-sm leading-relaxed text-slate-400">
          Files from Export CSV on My Flights work as they are. For flights from somewhere else,{" "}
          <button
            type="button"
            onClick={downloadExample}
            className="text-sky-300 underline underline-offset-2 hover:text-sky-200"
          >
            download the example file
          </button>{" "}
          and fill it in. Dates are written like 2026-12-30, times like 09:30 and airports as three-letter codes.
        </p>
      </div>

      <div aria-live="polite">
        {error && (
          <p className="mt-6 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </p>
        )}

        {savedCount !== null && (
          <div className="glass-card mt-6 flex flex-wrap items-center gap-x-4 gap-y-3 p-6">
            <CheckCircle2 className="h-6 w-6 text-emerald-300" />
            <p className="font-semibold">{countFlights(savedCount)} added to your logbook.</p>
            <Link href="/flights" className="font-semibold text-sky-300 hover:text-sky-200">
              See my flights
            </Link>
          </div>
        )}

        {plan && (
          <div className="glass-card mt-6 p-6">
            <h2 className="text-xl font-semibold">
              {plan.ready.length > 0 ? `${countFlights(plan.ready.length)} ready to add` : "Nothing new to add"}
            </h2>

            {plan.duplicates > 0 && (
              <p className="mt-2 text-sm text-slate-400">
                {countFlights(plan.duplicates)} skipped, because the same number, date and route is already in your
                logbook or earlier in the file.
              </p>
            )}

            {plan.problems.length > 0 && (
              <div className="mt-5 rounded-xl border border-amber-400/30 bg-amber-500/10 p-4 text-sm text-amber-100">
                <p className="font-semibold">
                  {plan.problems.length} {plan.problems.length === 1 ? "row" : "rows"} will not be added
                </p>
                <ul className="mt-2 max-h-56 space-y-1 overflow-y-auto">
                  {plan.problems.map((problem) => (
                    <li key={problem.row} className="break-words">
                      Row {problem.row}: {problem.message}.
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-amber-100/80">
                  Correct them in the file and choose it again, or add the other flights now.
                </p>
              </div>
            )}

            {plan.ready.length > 0 && (
              <>
                <ul className="mt-5 max-h-96 divide-y divide-white/10 overflow-y-auto rounded-xl border border-white/10 text-sm">
                  {plan.ready.slice(0, PREVIEW_ROWS).map((flight, index) => (
                    <li
                      key={index}
                      className="grid grid-cols-2 gap-x-4 gap-y-1 px-4 py-3 sm:grid-cols-[7rem_8rem_8rem_minmax(0,1fr)]"
                    >
                      <span className="font-semibold">{flight.flight_number}</span>
                      <span className="text-right sm:text-left">
                        {flight.departure_airport} to {flight.arrival_airport}
                      </span>
                      <span className="text-slate-300">{formatDate(flight.flight_date, "short")}</span>
                      <span className="truncate text-right text-slate-400 sm:text-left">{flight.airline_name}</span>
                    </li>
                  ))}
                </ul>
                {plan.ready.length > PREVIEW_ROWS && (
                  <p className="mt-2 text-sm text-slate-400">
                    And {(plan.ready.length - PREVIEW_ROWS).toLocaleString("en-US")} more.
                  </p>
                )}

                <button
                  type="button"
                  onClick={saveFlights}
                  disabled={busy !== null}
                  className="mt-6 rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 disabled:opacity-60"
                >
                  {busy === "saving" ? "Adding..." : `Add ${countFlights(plan.ready.length)}`}
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
