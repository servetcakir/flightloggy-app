"use client";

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
import { airportFacts } from "@/lib/data/place-facts";
import { formatDate } from "@/lib/flight-format";
import {
  airlineHref,
  airportHref,
  canonicalAirline,
  countryName,
  countValues,
  decodeParam,
  flightsAtAirport,
  longestFlight,
  share,
  summarize,
} from "@/lib/places";
import { useMyFlights } from "@/lib/use-my-flights";

function timeIn(timezone: string | null | undefined) {
  if (!timezone) return null;

  try {
    return new Date().toLocaleString("en-US", { timeZone: timezone, weekday: "short", hour: "numeric", minute: "2-digit" });
  } catch {
    // The browser does not know this time zone.
    return null;
  }
}

export default function AirportPage() {
  const code = decodeParam(useParams<{ code: string }>().code).trim().toUpperCase();
  const { flights, airports, loading, error } = useMyFlights(code);

  const airportByCode = new Map(airports.map((item) => [item.iata_code, item]));
  const airport = airportByCode.get(code);
  const here = flightsAtAirport(flights, code);
  const { first, latest } = summarize(here);
  const connections = countValues(
    here.map((flight) =>
      flight.departure_airport === code ? flight.arrival_airport : flight.departure_airport
    )
  );

  const localTime = timeIn(airport?.timezone);
  const longest = longestFlight(here);
  const [aircraft] = countValues(here.map((flight) => flight.aircraft_type));
  const notes: PlaceNote[] = [];

  if (localTime) notes.push({ label: "Local time now", value: localTime });
  if (here.length > 0) notes.push({ label: "Part of your flights", value: share(here.length, flights.length) });
  if (longest) notes.push({ label: "Your longest flight here", value: <FlightLink flight={longest} /> });
  if (aircraft) notes.push({ label: "Your most common aircraft here", value: aircraft.name });

  return (
    <PlacePage loading={loading} error={error}>
      {!airport && here.length === 0 ? (
        <div className="glass-card p-8">
          <h1 className="text-2xl font-bold">Airport not found</h1>
          <p className="mt-2 text-slate-400">No airport has the code {code}.</p>
        </div>
      ) : (
        <>
          <header className="glass-card p-6 sm:p-8">
            <div className="flex flex-col gap-x-6 gap-y-2 sm:flex-row sm:items-center">
              <p className="text-5xl font-bold tracking-tight text-sky-300">{code}</p>
              <div>
                <h1 className="text-2xl font-bold leading-tight">{airport?.airport_name ?? code}</h1>
                <p className="mt-1 text-slate-400">
                  {[airport?.city, countryName(airport?.country)].filter(Boolean).join(", ")}
                </p>
              </div>
            </div>

            {here.length > 0 ? (
              <PlaceFacts
                facts={[
                  { label: "Flights", value: here.length.toLocaleString("en-US") },
                  {
                    label: "Departures",
                    value: here.filter((flight) => flight.departure_airport === code).length.toLocaleString("en-US"),
                  },
                  {
                    label: "Arrivals",
                    value: here.filter((flight) => flight.arrival_airport === code).length.toLocaleString("en-US"),
                  },
                  { label: "First flight", value: formatDate(first, "short") },
                  { label: "Latest flight", value: formatDate(latest, "short") },
                ]}
              />
            ) : (
              <p className="mt-6 text-slate-300">You have no flights at this airport yet.</p>
            )}
          </header>

          <PlaceAbout name={code} fact={airportFacts[code]} notes={notes} />

          {here.length > 0 && (
            <>
              <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
                <PlaceList
                  title={`Routes with ${code}`}
                  empty="No routes yet."
                  rows={connections.map(({ name, count }) => ({
                    key: name,
                    label: name,
                    detail: airportByCode.get(name)?.airport_name,
                    count,
                    href: airportHref(name),
                  }))}
                />
                <PlaceList
                  title="Airlines"
                  empty="No airlines yet."
                  rows={countValues(here.map((flight) => flight.airline_name && canonicalAirline(flight.airline_name))).map(({ name, count }) => ({
                    key: name,
                    label: name,
                    count,
                    href: airlineHref(name),
                  }))}
                />
              </div>
              <PlaceFlights flights={here} />
            </>
          )}
        </>
      )}
    </PlacePage>
  );
}
