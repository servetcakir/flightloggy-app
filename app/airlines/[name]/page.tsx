"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import {
  FlightLink,
  PlaceAbout,
  PlaceFacts,
  PlaceFlights,
  PlaceList,
  PlacePage,
  type PlaceNote,
} from "@/components/place-page";
import { getAirlineByName, getAirlineLogoPathFromName } from "@/lib/data/airlines";
import { airlineFacts } from "@/lib/data/place-facts";
import { formatDate, formatDuration, formatMiles } from "@/lib/flight-format";
import {
  airportHref,
  countValues,
  decodeParam,
  flightsWithAirline,
  longestFlight,
  routeKey,
  share,
  summarize,
} from "@/lib/places";
import { useMyFlights } from "@/lib/use-my-flights";

export default function AirlinePage() {
  const requested = decodeParam(useParams<{ name: string }>().name).trim();
  const { flights, airports, loading, error } = useMyFlights();

  const known = getAirlineByName(requested);
  const flown = flightsWithAirline(flights, requested);
  const name = known?.name ?? flown[0]?.airline_name ?? requested;
  const logoPath = getAirlineLogoPathFromName(requested);
  const airportNames = new Map(airports.map((item) => [item.iata_code, item.airport_name]));
  const { miles, minutes, first, latest } = summarize(flown);

  const longest = longestFlight(flown);
  const withDistance = flown.filter((flight) => flight.distance_miles);
  const notes: PlaceNote[] = [];

  if (flown.length > 0) notes.push({ label: "Part of your flights", value: share(flown.length, flights.length) });
  if (longest) notes.push({ label: "Your longest flight", value: <FlightLink flight={longest} /> });
  if (withDistance.length > 1) {
    notes.push({ label: "Your average flight", value: formatMiles(Math.round(miles / withDistance.length)) });
  }

  return (
    <PlacePage loading={loading} error={error}>
      <header className="glass-card p-6 sm:p-8">
        <div className="flex items-center gap-5">
          {logoPath && (
            <img
              src={logoPath}
              alt=""
              className="h-16 w-16 shrink-0 rounded-xl bg-white object-contain p-2"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          )}
          <div className="min-w-0">
            <h1 className="break-words text-3xl font-bold leading-tight">{name}</h1>
            {known && <p className="mt-1 text-slate-400">Airline code {known.code}</p>}
          </div>
        </div>

        {flown.length > 0 ? (
          <PlaceFacts
            facts={[
              { label: "Flights", value: flown.length.toLocaleString("en-US") },
              { label: "Distance", value: formatMiles(miles) },
              { label: "Time in the air", value: formatDuration(minutes) },
              { label: "First flight", value: formatDate(first, "short") },
              { label: "Latest flight", value: formatDate(latest, "short") },
            ]}
          />
        ) : (
          <p className="mt-6 text-slate-300">
            You have no flights with this airline yet.{" "}
            <Link href="/add-flight" className="font-semibold text-sky-300 hover:text-sky-200">
              Add a flight
            </Link>
          </p>
        )}
      </header>

      <PlaceAbout name={name} fact={airlineFacts[name]} notes={notes} />

      {flown.length > 0 && (
        <>
          <div className="mt-6 grid items-start gap-6 lg:grid-cols-3">
            <PlaceList
              title="Aircraft"
              empty="No aircraft types saved."
              rows={countValues(flown.map((flight) => flight.aircraft_type)).map(({ name, count }) => ({
                key: name,
                label: name,
                count,
              }))}
            />
            <PlaceList
              title="Routes"
              empty="No routes yet."
              rows={countValues(flown.map(routeKey)).map(({ name, count }) => ({ key: name, label: name, count }))}
            />
            <PlaceList
              title="Airports"
              empty="No airports yet."
              rows={countValues(
                // A Set, so a flight that returns to where it started counts once.
                flown.flatMap((flight) => Array.from(new Set([flight.departure_airport, flight.arrival_airport])))
              ).map(({ name, count }) => ({
                key: name,
                label: name,
                detail: airportNames.get(name),
                count,
                href: airportHref(name),
              }))}
            />
          </div>
          <PlaceFlights flights={flown} />
        </>
      )}
    </PlacePage>
  );
}
