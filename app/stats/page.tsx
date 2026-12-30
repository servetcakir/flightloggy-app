"use client";

import Link from "next/link";
import { useState } from "react";
import { AircraftInfo } from "@/components/aircraft-info";
import { PeriodChart } from "@/components/period-chart";
import { PlaceList } from "@/components/place-page";
import { aircraftSpecs } from "@/lib/data/aircraft-specs";
import { formatDuration } from "@/lib/flight-format";
import { byMonth, byYear, flightYears, yearOf } from "@/lib/periods";
import { airlineHref, airportHref, canonicalAirline, countValues, routeKey, summarize } from "@/lib/places";
import { useMyFlights } from "@/lib/use-my-flights";

export default function StatsPage() {
  const { flights: allFlights, airports, loading, error } = useMyFlights();
  const [year, setYear] = useState("all");

  const years = flightYears(allFlights);
  const flights = year === "all" ? allFlights : allFlights.filter((flight) => yearOf(flight) === year);
  const undated = allFlights.filter((flight) => !flight.flight_date).length;
  const { miles, minutes } = summarize(flights);

  const airportByCode = new Map(airports.map((airport) => [airport.iata_code, airport]));
  const airportCounts = countValues(
    // A Set, so a flight that returns to where it started counts once.
    flights.flatMap((flight) => Array.from(new Set([flight.departure_airport, flight.arrival_airport])))
  );
  const airlineCounts = countValues(
    flights.map((flight) => flight.airline_name && canonicalAirline(flight.airline_name))
  );
  const aircraftCounts = countValues(flights.map((flight) => flight.aircraft_type));
  const countries = new Set(airportCounts.flatMap(({ name }) => airportByCode.get(name)?.country ?? []));
  const topAircraft = aircraftCounts.find(({ name }) => aircraftSpecs[name]);

  const totals = [
    { label: "Flights", value: flights.length.toLocaleString("en-US") },
    { label: "Miles", value: miles.toLocaleString("en-US") },
    { label: "Time in the air", value: formatDuration(minutes) },
    { label: "Countries", value: countries.size.toLocaleString("en-US") },
    { label: "Airports", value: airportCounts.length.toLocaleString("en-US") },
    { label: "Airlines", value: airlineCounts.length.toLocaleString("en-US") },
  ];

  return (
    <main className="page-container text-white">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Stats</h1>
          <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm font-semibold text-sky-300">
            <Link href="/timeline" className="hover:text-sky-200">
              See your timeline
            </Link>
            {years.length > 0 && (
              <Link href={`/recap?year=${year === "all" ? years[0] : year}`} className="hover:text-sky-200">
                Get your {year === "all" ? years[0] : year} as a picture
              </Link>
            )}
          </div>
        </div>
        {years.length > 0 && (
          <select
            aria-label="Period"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className="select-field sm:w-44"
          >
            <option value="all">All time</option>
            {years.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        )}
      </div>

      {loading ? (
        <p>Loading your flights...</p>
      ) : error ? (
        <p className="rounded-xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-300">{error}</p>
      ) : allFlights.length === 0 ? (
        <div className="glass-card p-8">
          <p className="text-slate-300">Your totals show here once you have a flight.</p>
          <Link href="/add-flight" className="mt-3 inline-block font-semibold text-sky-300 hover:text-sky-200">
            Add your first flight
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          <dl className="glass-card grid grid-cols-2 gap-x-6 gap-y-6 p-6 sm:grid-cols-3 lg:grid-cols-6">
            {totals.map((item) => (
              <div key={item.label}>
                <dt className="text-sm text-slate-400">{item.label}</dt>
                <dd className="mt-1 text-2xl font-bold">{item.value}</dd>
              </div>
            ))}
          </dl>

          {year !== "all" ? (
            <PeriodChart periods={byMonth(flights, year)} />
          ) : (
            years.length > 0 && (
              <PeriodChart
                periods={byYear(allFlights)}
                per="year"
                onPick={setYear}
                note={undated > 0 ? `Flights without a date are not in this chart: ${undated.toLocaleString("en-US")}` : undefined}
              />
            )
          )}

          {/* The key closes "Show all" when the period changes. */}
          <div key={year} className="grid items-start gap-6 lg:grid-cols-2">
            <PlaceList
              title="Airlines"
              empty="No airlines yet."
              rows={airlineCounts.map(({ name, count }) => ({ key: name, label: name, count, href: airlineHref(name) }))}
            />
            <PlaceList
              title="Airports"
              empty="No airports yet."
              rows={airportCounts.map(({ name, count }) => ({
                key: name,
                label: name,
                detail: airportByCode.get(name)?.airport_name,
                count,
                href: airportHref(name),
              }))}
            />
            <PlaceList
              title="Routes"
              empty="No routes yet."
              rows={countValues(flights.map(routeKey)).map(({ name, count }) => ({ key: name, label: name, count }))}
            />
            <PlaceList
              title="Aircraft"
              empty="No aircraft types saved."
              rows={aircraftCounts.map(({ name, count }) => ({ key: name, label: name, count }))}
            />
          </div>

          {topAircraft && <AircraftInfo spec={aircraftSpecs[topAircraft.name]} note="The aircraft you fly most" />}
        </div>
      )}
    </main>
  );
}
