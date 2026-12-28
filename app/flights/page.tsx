"use client";

import React, { useEffect, useState } from "react";
import { Pencil, Save, Trash2, X } from "lucide-react";
import { calculateDurationMinutes } from "@/lib/duration";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";

type Flight = {
  id: string;
  flight_number: string | null;
  flight_date: string | null;
  airline_name: string | null;
  departure_airport: string | null;
  arrival_airport: string | null;
  aircraft_type: string | null;
  distance_miles: number | null;
  departure_time: string | null;
  arrival_time: string | null;
  duration_minutes: number | null;
  notes: string | null;
};

type EditForm = {
  flight_number: string;
  flight_date: string;
  airline_name: string;
  departure_airport: string;
  arrival_airport: string;
  departure_time: string;
  arrival_time: string;
  aircraft_type: string;
  notes: string;
};

type AirportDistanceData = {
  iata_code: string;
  latitude: number;
  longitude: number;
  timezone: string | null;
};

type AirportNameData = {
  iata_code: string;
  airport_name: string;
};

const inputClass =
  "w-full rounded-lg border border-white/10 bg-white/10 px-2 py-1 text-sm text-white outline-none focus:border-sky-400";

  function calculateDistanceMiles(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ) {
    const earthRadiusMiles = 3958.8;
  
    const toRadians = (degrees: number) => degrees * (Math.PI / 180);
  
    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);
  
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRadians(lat1)) *
        Math.cos(toRadians(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
  
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  
    return Math.round(earthRadiusMiles * c);
  }
  
  function getAirlineCode(flightNumber: string | null) {
    if (!flightNumber) return null;
  
    const match = flightNumber.toUpperCase().match(/^[A-Z0-9]{2}/);
  
    return match ? match[0] : null;
  }
  
  function getAirlineLogoPath(flightNumber: string | null) {
    const code = getAirlineCode(flightNumber);
  
    if (!code) return null;
  
    return `/airlines/${code}.png`;
  }

  function formatDate(date: string | null) {
    if (!date) return "—";
  
    // Noon local time, so the date does not shift to the day before.
    return new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }

  function escapeCsvValue(value: unknown) {
    if (value === null || value === undefined) return "";
  
    const stringValue = String(value);
    const escaped = stringValue.replace(/"/g, '""');
  
    return `"${escaped}"`;
  }

export default function FlightsPage() {
  const [flights, setFlights] = useState<Flight[]>([]);
  const [airportNames, setAirportNames] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [airlineFilter, setAirlineFilter] = useState("all");
  const [aircraftFilter, setAircraftFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [editForm, setEditForm] = useState<EditForm>({
    flight_number: "",
    flight_date: "",
    airline_name: "",
    departure_airport: "",
    arrival_airport: "",
    departure_time: "",
    arrival_time: "",
    aircraft_type: "",
    notes: "",
  });

  async function fetchFlights() {
    setLoading(true);
    setError("");

    const supabase = createClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      setError("You must be logged in to view flights.");
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("flights")
      .select("*")
      .eq("user_id", user.id)
      .order("flight_date", { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setFlights(data || []);

const airportCodes = Array.from(
  new Set(
    (data || [])
      .flatMap((flight) => [
        flight.departure_airport,
        flight.arrival_airport,
      ])
      .filter(Boolean)
  )
) as string[];

if (airportCodes.length > 0) {
  const { data: airportsData } = await supabase
    .from("airports")
    .select("iata_code, airport_name")
    .in("iata_code", airportCodes);

  const airportMap: Record<string, string> = {};

  (airportsData || []).forEach((airport: AirportNameData) => {
    airportMap[airport.iata_code] = airport.airport_name;
  });

  setAirportNames(airportMap);
}
    }

    setLoading(false);
  }

  function startEditing(flight: Flight) {
    setEditingId(flight.id);
    setEditForm({
      flight_number: flight.flight_number || "",
      flight_date: flight.flight_date || "",
      airline_name: flight.airline_name || "",
      departure_airport: flight.departure_airport || "",
      arrival_airport: flight.arrival_airport || "",
      departure_time: flight.departure_time || "",
      arrival_time: flight.arrival_time || "",
      aircraft_type: flight.aircraft_type || "",
      notes: flight.notes || "",
    });
  }

  function cancelEditing() {
    setEditingId(null);
    setEditForm({
      flight_number: "",
      flight_date: "",
      airline_name: "",
      departure_airport: "",
      arrival_airport: "",
      departure_time: "",
      arrival_time: "",
      aircraft_type: "",
      notes: "",
    });
  }

  function updateEditField(field: keyof EditForm, value: string) {
    setEditForm((current) => ({ ...current, [field]: value }));
  }

  async function saveEdit(id: string) {
    setSavingId(id);
    setError("");

    const supabase = createClient();

const departureAirportCode = editForm.departure_airport.trim().toUpperCase();
const arrivalAirportCode = editForm.arrival_airport.trim().toUpperCase();

const { data: selectedAirports, error: selectedAirportsError } = await supabase
  .from("airports")
  .select("iata_code, latitude, longitude, timezone")
  .in("iata_code", [departureAirportCode, arrivalAirportCode]);

if (selectedAirportsError) {
  setError(selectedAirportsError.message);
  setSavingId(null);
  return;
}

const departureAirport = selectedAirports?.find(
  (airport: AirportDistanceData) => airport.iata_code === departureAirportCode
);

const arrivalAirport = selectedAirports?.find(
  (airport: AirportDistanceData) => airport.iata_code === arrivalAirportCode
);

if (!departureAirport || !arrivalAirport) {
  setError("One or both airport codes were not found in the airports database.");
  setSavingId(null);
  return;
}

const distanceMiles = calculateDistanceMiles(
  departureAirport.latitude,
  departureAirport.longitude,
  arrivalAirport.latitude,
  arrivalAirport.longitude
);

const durationMinutes = calculateDurationMinutes(
  editForm.flight_date,
  editForm.departure_time,
  editForm.arrival_time,
  departureAirport.timezone,
  arrivalAirport.timezone
);

const { error } = await supabase
  .from("flights")
  .update({
        flight_number: editForm.flight_number.trim(),
        flight_date: editForm.flight_date,
        airline_name: editForm.airline_name.trim(),
        departure_airport: departureAirportCode,
        arrival_airport: arrivalAirportCode,
        departure_time: editForm.departure_time,
        arrival_time: editForm.arrival_time,
        duration_minutes: durationMinutes,
        distance_miles: distanceMiles,
        aircraft_type: editForm.aircraft_type.trim() || null,
        notes: editForm.notes.trim() || null,
      })
      .eq("id", id);

    if (error) {
      setError(error.message);
    } else {
      setFlights((currentFlights) =>
        currentFlights.map((flight) =>
          flight.id === id
            ? {
                ...flight,
                flight_number: editForm.flight_number.trim(),
                flight_date: editForm.flight_date,
                airline_name: editForm.airline_name.trim(),
                departure_airport: departureAirportCode,
                arrival_airport: arrivalAirportCode,
                departure_time: editForm.departure_time,
                arrival_time: editForm.arrival_time,
                duration_minutes: durationMinutes,
                distance_miles: distanceMiles,
                aircraft_type: editForm.aircraft_type.trim() || null,
                notes: editForm.notes.trim() || null,
              }
            : flight
        )
      );

      cancelEditing();
    }

    setSavingId(null);
  }

  const [expandedNoteId, setExpandedNoteId] = useState<string | null>(null);

  async function deleteFlight(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this flight?"
    );

    if (!confirmed) return;

    setDeletingId(id);
    setError("");

    const supabase = createClient();

    const { error } = await supabase.from("flights").delete().eq("id", id);

    if (error) {
      setError(error.message);
    } else {
      setFlights((currentFlights) =>
        currentFlights.filter((flight) => flight.id !== id)
      );
    }

    setDeletingId(null);
  }

  function exportFlightsToCsv() {
    const flightsToExport = filteredFlights.length > 0 ? filteredFlights : flights;
  
    if (!flightsToExport.length) {
      alert("No flights to export yet.");
      return;
    }
  
    const headers = [
      "Flight Number",
      "Date",
      "Airline",
      "Departure Airport",
      "Arrival Airport",
      "Departure Time",
      "Arrival Time",
      "Aircraft Type",
      "Distance Miles",
      "Duration Minutes",
      "Duration",
      "Notes",
    ];
  
    const rows = flightsToExport.map((flight) => [
      flight.flight_number,
      flight.flight_date,
      flight.airline_name,
      flight.departure_airport,
      flight.arrival_airport,
      flight.departure_time ? flight.departure_time.slice(0, 5) : "",
      flight.arrival_time ? flight.arrival_time.slice(0, 5) : "",
      flight.aircraft_type,
      flight.distance_miles,
      flight.duration_minutes,
      flight.duration_minutes
        ? `${Math.floor(flight.duration_minutes / 60)}h ${
            flight.duration_minutes % 60
          }m`
        : "",
      flight.notes,
    ]);
  
    const csv = [
      headers.map(escapeCsvValue).join(","),
      ...rows.map((row) => row.map(escapeCsvValue).join(",")),
    ].join("\n");
  
    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });
  
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
  
    link.href = url;
    link.download = `flightloggy-flights-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
  
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  
    URL.revokeObjectURL(url);
  }

  useEffect(() => {
    fetchFlights();
  }, []);

  const uniqueAirlines = Array.from(
    new Set(flights.map((flight) => flight.airline_name).filter(Boolean))
  ) as string[];
  
  const uniqueAircraftTypes = Array.from(
    new Set(flights.map((flight) => flight.aircraft_type).filter(Boolean))
  ) as string[];
  
  const filteredFlights = flights
  .filter((flight) => {
    const search = searchQuery.toLowerCase();

    const matchesSearch =
      !search ||
      flight.flight_number?.toLowerCase().includes(search) ||
      flight.airline_name?.toLowerCase().includes(search) ||
      flight.departure_airport?.toLowerCase().includes(search) ||
      flight.arrival_airport?.toLowerCase().includes(search) ||
      flight.aircraft_type?.toLowerCase().includes(search) ||
      flight.notes?.toLowerCase().includes(search);

    const matchesAirline =
      airlineFilter === "all" || flight.airline_name === airlineFilter;

    const matchesAircraft =
      aircraftFilter === "all" || flight.aircraft_type === aircraftFilter;

    return matchesSearch && matchesAirline && matchesAircraft;
  })
  .sort((a, b) => {
    if (sortBy === "newest") {
      return (
        new Date(b.flight_date || "").getTime() -
        new Date(a.flight_date || "").getTime()
      );
    }

    if (sortBy === "oldest") {
      return (
        new Date(a.flight_date || "").getTime() -
        new Date(b.flight_date || "").getTime()
      );
    }

    if (sortBy === "most_miles") {
      return Number(b.distance_miles || 0) - Number(a.distance_miles || 0);
    }

    if (sortBy === "least_miles") {
      return Number(a.distance_miles || 0) - Number(b.distance_miles || 0);
    }

    if (sortBy === "longest") {
      return Number(b.duration_minutes || 0) - Number(a.duration_minutes || 0);
    }

    if (sortBy === "shortest") {
      return Number(a.duration_minutes || 0) - Number(b.duration_minutes || 0);
    }

    return 0;
  });

  function formatAirport(code: string | null) {
    if (!code) return "—";
  
    const name = airportNames[code];
  
    if (!name) return code;
  
    return `${name} (${code})`;
  }

  if (loading) {
    return (
      <main className="min-h-screen p-8 text-white">
        <p>Loading flights...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen p-8 text-white">
        <p className="text-red-400">Error: {error}</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-8 text-white">
      <div className="mx-auto max-w-7xl">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
  <div>
    <h1 className="mb-2 text-4xl font-bold">My Flights</h1>
    <p className="text-slate-300">
      View, edit, and delete flights saved in your flight log.
    </p>
  </div>

  <button
    type="button"
    onClick={exportFlightsToCsv}
    className="inline-flex items-center justify-center rounded-xl border border-sky-400/30 bg-sky-500/10 px-4 py-2.5 text-sm font-semibold text-sky-300 transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.02] hover:bg-sky-500/20"
  >
    Export CSV
  </button>
</div>

        <div className="mb-6 grid gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 sm:grid-cols-4">
  <input
    type="text"
    placeholder="Search flights, airlines, airports, aircraft..."
    value={searchQuery}
    onChange={(e) => setSearchQuery(e.target.value)}
    className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400/50 focus:outline-none focus:ring-1 focus:ring-sky-400/30 sm:col-span-1"
  />

  <select
    value={airlineFilter}
    onChange={(e) => setAirlineFilter(e.target.value)}
    className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white focus:border-sky-400/50 focus:outline-none focus:ring-1 focus:ring-sky-400/30"
  >
    <option value="all">All airlines</option>
    {uniqueAirlines.map((airline) => (
      <option key={airline} value={airline}>
        {airline}
      </option>
    ))}
  </select>

  <select
    value={aircraftFilter}
    onChange={(e) => setAircraftFilter(e.target.value)}
    className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white focus:border-sky-400/50 focus:outline-none focus:ring-1 focus:ring-sky-400/30"
  >
    <option value="all">All aircraft</option>
    {uniqueAircraftTypes.map((aircraft) => (
      <option key={aircraft} value={aircraft}>
        {aircraft}
      </option>
    ))}
  </select>

  <select
  value={sortBy}
  onChange={(e) => setSortBy(e.target.value)}
  className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white focus:border-sky-400/50 focus:outline-none focus:ring-1 focus:ring-sky-400/30"
>
  <option value="newest">Newest first</option>
  <option value="oldest">Oldest first</option>
  <option value="most_miles">Most miles</option>
  <option value="least_miles">Least miles</option>
  <option value="longest">Longest duration</option>
  <option value="shortest">Shortest duration</option>
</select>
</div>

<p className="mb-4 text-sm text-slate-400">
  Showing {filteredFlights.length} of {flights.length} flights
</p>
       
{filteredFlights.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-8">
            <p>No flights added yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-white/10 bg-white/5 shadow-xl">
            <table className="w-full min-w-[1100px] text-left text-sm">
              <thead className="bg-white/10 text-slate-200">
                <tr>
                  <th className="p-4">Flight</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Airline</th>
                  <th className="p-4">From</th>
                  <th className="p-4">To</th>
                  <th className="p-4">Departure</th>
                  <th className="p-4">Arrival</th>
                  <th className="p-4">Aircraft</th>
                  <th className="p-4">Miles</th>
                  <th className="p-4">Duration</th>
                  <th className="p-4">Notes</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody>
              {filteredFlights.map((flight) => {
                  const isEditing = editingId === flight.id;

                  return (
                    <React.Fragment key={flight.id}>
                      <tr className="border-t border-white/10 hover:bg-white/10">
                      <td className="p-4 font-semibold">
                        {isEditing ? (
                          <input
                            className={inputClass}
                            value={editForm.flight_number}
                            onChange={(e) =>
                              updateEditField("flight_number", e.target.value)
                            }
                          />
                        ) : (
                          flight.flight_number ? (
                            <Link
                              href={`/flights/${flight.id}`}
                              className="rounded-lg bg-sky-500/10 px-3 py-1 text-sky-300 ring-1 ring-sky-400/20 transition hover:bg-sky-500/20"
                            >
                              {flight.flight_number}
                            </Link>
                          ) : (
                            "—"
                          )
                        )}
                      </td>

                      <td className="p-4">
                        {isEditing ? (
                          <input
                            type="date"
                            className={inputClass}
                            value={editForm.flight_date}
                            onChange={(e) =>
                              updateEditField("flight_date", e.target.value)
                            }
                          />
                        ) : (
                          formatDate(flight.flight_date)
                        )}
                      </td>

                      <td className="p-4">
  {isEditing ? (
    <input
      className={inputClass}
      value={editForm.airline_name}
      onChange={(e) =>
        updateEditField("airline_name", e.target.value)
      }
    />
  ) : (
    <div className="flex items-center gap-3">
      {getAirlineLogoPath(flight.flight_number) && (
        <img
          src={getAirlineLogoPath(flight.flight_number) || ""}
          alt={flight.airline_name || "Airline logo"}
          className="h-7 w-7 rounded bg-white object-contain p-1"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
      )}
      <span>{flight.airline_name || "—"}</span>
    </div>
  )}
</td>

                      <td className="p-4">
                        {isEditing ? (
                          <input
                            maxLength={3}
                            className={inputClass}
                            value={editForm.departure_airport}
                            onChange={(e) =>
                              updateEditField("departure_airport", e.target.value)
                            }
                          />
                        ) : (
                          formatAirport(flight.departure_airport)
                        )}
                      </td>

                      <td className="p-4">
                        {isEditing ? (
                          <input
                            maxLength={3}
                            className={inputClass}
                            value={editForm.arrival_airport}
                            onChange={(e) =>
                              updateEditField("arrival_airport", e.target.value)
                            }
                          />
                        ) : (
                          formatAirport(flight.arrival_airport)
                        )}
                      </td>

                      <td className="p-4">
    {isEditing ? (
    <input
      type="time"
      className={inputClass}
      value={editForm.departure_time}
      onChange={(e) =>
        updateEditField("departure_time", e.target.value)
      }
    />
  ) : (
    flight.departure_time
  ? flight.departure_time.slice(0, 5)
  : "—"
  )}
</td>

<td className="p-4">
  {isEditing ? (
    <input
      type="time"
      className={inputClass}
      value={editForm.arrival_time}
      onChange={(e) =>
        updateEditField("arrival_time", e.target.value)
      }
    />
  ) : (
    flight.arrival_time
  ? flight.arrival_time.slice(0, 5)
  : "—"
  )}
</td>

                      <td className="p-4">
                        {isEditing ? (
                          <input
                            className={inputClass}
                            value={editForm.aircraft_type}
                            onChange={(e) =>
                              updateEditField("aircraft_type", e.target.value)
                            }
                          />
                        ) : (
                          flight.aircraft_type || "—"
                        )}
                      </td>

                      <td className="p-4">
                        {flight.distance_miles
                          ? `${Math.round(
                              Number(flight.distance_miles)
                            ).toLocaleString()} mi`
                          : "—"}
                      </td>

                      <td className="p-4">
                        {flight.duration_minutes
                          ? `${Math.floor(flight.duration_minutes / 60)}h ${
                              flight.duration_minutes % 60
                            }m`
                          : "—"}
                      </td>

                      <td className="p-4">
  {isEditing ? (
    <textarea
      rows={2}
      className={`${inputClass} resize-none`}
      value={editForm.notes}
      onChange={(e) => updateEditField("notes", e.target.value)}
      placeholder="Optional notes..."
    />
  ) : flight.notes ? (
    <button
      onClick={() =>
        setExpandedNoteId(expandedNoteId === flight.id ? null : flight.id)
      }
      className="rounded-lg border border-sky-400/30 bg-sky-500/10 px-3 py-2 text-xs font-medium text-sky-300 hover:bg-sky-500/20"
    >
      {expandedNoteId === flight.id ? "Hide note" : "View note"}
    </button>
  ) : (
    <span className="text-slate-500">—</span>
  )}
</td>

                      <td className="p-4 text-right">
                        {isEditing ? (
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => saveEdit(flight.id)}
                              disabled={savingId === flight.id}
                              className="inline-flex items-center gap-2 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-300 transition-all duration-200 hover:scale-[1.03] hover:bg-emerald-500/20 disabled:opacity-60"
                            >
                              <Save className="h-4 w-4" />
                              {savingId === flight.id ? "Saving..." : "Save"}
                            </button>

                            <button
                              onClick={cancelEditing}
                              className="inline-flex items-center gap-2 rounded-lg border border-slate-400/30 bg-slate-500/10 px-3 py-2 text-xs font-medium text-slate-300 transition-all duration-200 hover:scale-[1.03] hover:bg-slate-500/20"
                            >
                              <X className="h-4 w-4" />
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => startEditing(flight)}
                              className="inline-flex items-center gap-2 rounded-lg border border-sky-400/30 bg-sky-500/10 px-3 py-2 text-xs font-medium text-sky-300 transition-all duration-200 hover:scale-[1.03] hover:bg-sky-500/20"
                            >
                              <Pencil className="h-4 w-4" />
                              Edit
                            </button>

                            <button
                              onClick={() => deleteFlight(flight.id)}
                              disabled={deletingId === flight.id}
                              className="inline-flex items-center gap-2 rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-300 transition-all duration-200 hover:scale-[1.03] hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              <Trash2 className="h-4 w-4" />
                              {deletingId === flight.id ? "Deleting..." : "Delete"}
                            </button>
                          </div>
                        )}
                            </td>
    </tr>

    {expandedNoteId === flight.id && flight.notes && (
      <tr className="border-t border-white/10 bg-white/5">
        <td colSpan={12} className="p-4">
          <div className="rounded-xl border border-white/10 bg-slate-950/60 p-4">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-sky-300">
              Flight Note
            </p>
            <p className="whitespace-pre-wrap text-sm text-slate-300">
              {flight.notes}
            </p>
          </div>
        </td>
      </tr>
    )}
    </React.Fragment>
);
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
