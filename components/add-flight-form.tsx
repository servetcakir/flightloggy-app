"use client";

import { AirportCombobox } from "@/components/airport-combobox";
import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { calculateDurationMinutes } from "@/lib/duration";
import { createClient } from "@/lib/supabase/client";
import { emptyFlightForm, type FlightFormData } from "@/lib/types/flight";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { airlines, getAirlineNameFromFlightNumber } from "@/lib/data/airlines";
import { SimpleCombobox } from "@/components/simple-combobox";

type Airport = {
  iata_code: string;
  airport_name: string;
  city: string | null;
  country: string | null;
  latitude: number;
  longitude: number;
  timezone: string | null;
};

const aircraftTypes = [
  "Airbus A220-100",
  "Airbus A220-300",
  "Airbus A318",
  "Airbus A319",
  "Airbus A319neo",
  "Airbus A320",
  "Airbus A320neo",
  "Airbus A321",
  "Airbus A321neo",
  "Airbus A321LR",
  "Airbus A321XLR",
  "Airbus A330-200",
  "Airbus A330-300",
  "Airbus A330-800neo",
  "Airbus A330-900neo",
  "Airbus A350-900",
  "Airbus A350-1000",
  "Airbus A380-800",
  "Airbus A300-600",
  "Airbus A310-300",
  "Airbus A340-200",
  "Airbus A340-300",
  "Airbus A340-500",
  "Airbus A340-600",
  "Boeing 717-200",
  "Boeing 727-200",
  "Boeing 737-100",
  "Boeing 737-200",
  "Boeing 737-300",
  "Boeing 737-400",
  "Boeing 737-500",
  "Boeing 737-600",
  "Boeing 737-700",
  "Boeing 737-800",
  "Boeing 737-900",
  "Boeing 737 MAX 7",
  "Boeing 737 MAX 8",
  "Boeing 737 MAX 9",
  "Boeing 737 MAX 10",
  "Boeing 747-100",
  "Boeing 747-200",
  "Boeing 747-300",
  "Boeing 747-400",
  "Boeing 747-8",
  "Boeing 757-200",
  "Boeing 757-300",
  "Boeing 767-200",
  "Boeing 767-300",
  "Boeing 767-400",
  "Boeing 777-200",
  "Boeing 777-200ER",
  "Boeing 777-300",
  "Boeing 777-300ER",
  "Boeing 777-9",
  "Boeing 787-3",
  "Boeing 787-8",
  "Boeing 787-9",
  "Boeing 787-10",
  "Embraer E135",
  "Embraer E140",
  "Embraer E145",
  "Embraer E170",
  "Embraer E175",
  "Embraer E190",
  "Embraer E190-E2",
  "Embraer E195",
  "Embraer E195-E2",
  "Embraer Lineage 1000",
  "ATR 42-500",
  "ATR 42-600",
  "ATR 72-500",
  "ATR 72-600",
  "Bombardier CRJ100",
  "Bombardier CRJ200",
  "Bombardier CRJ700",
  "Bombardier CRJ900",
  "Bombardier CRJ1000",
  "Bombardier Dash 8 Q400",
  "De Havilland Dash 8-100",
  "De Havilland Dash 8-200",
  "De Havilland Dash 8-300",
  "COMAC ARJ21",
  "COMAC C919",
  "Sukhoi Superjet 100",
  "Antonov An-24",
  "Antonov An-148",
  "Antonov An-225",
  "Lockheed C-130 Hercules",
  "Boeing KC-46 Pegasus",
  "Airbus A400M",
  "Boeing E-3 Sentry",
];

const airlineOptions = airlines.map((airline) => airline.name);

const inputClassName =
  "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-slate-300 placeholder:text-slate-500 focus:border-sky-400/50 focus:outline-none focus:ring-1 focus:ring-sky-400/30";

const labelClassName = "text-sm font-medium text-sky-200/80";

function dateStringToDate(value: string) {
  if (!value) return null;
  return new Date(`${value}T12:00:00`);
}

function dateToDateString(date: Date | null) {
  if (!date) return "";
  return date.toISOString().split("T")[0];
}

function timeStringToDate(value: string) {
  if (!value) return null;

  const [hours, minutes] = value.split(":").map(Number);
  const date = new Date();

  date.setHours(hours);
  date.setMinutes(minutes);
  date.setSeconds(0);

  return date;
}

function dateToTimeString(date: Date | null) {
  if (!date) return "";

  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  return `${hours}:${minutes}`;
}

export function AddFlightForm() {
  const [form, setForm] = useState<FlightFormData>(emptyFlightForm);
  const [airports, setAirports] = useState<Airport[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingAirports, setLoadingAirports] = useState(true);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    async function fetchAirports() {
      const supabase = createClient();

      const { data, error } = await supabase
        .from("airports")
        .select("iata_code, airport_name, city, country, latitude, longitude, timezone")
        .not("iata_code", "is", null)
        .order("iata_code", { ascending: true });

      if (error) {
        setErrorMessage(error.message);
      } else {
        setAirports(data || []);
      }

      setLoadingAirports(false);
    }

    fetchAirports();
  }, []);

  function updateField(field: keyof FlightFormData, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }
  
  function detectAirline(flightNumber: string) {
    const airlineName = getAirlineNameFromFlightNumber(flightNumber);
  
    if (!airlineName) return;
  
    setForm((prev) => ({
      ...prev,
      airline_name: airlineName,
    }));
  }
  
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

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setIsLoading(true);
    setSuccessMessage(null);
    setErrorMessage(null);

    const supabase = createClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      setIsLoading(false);
      setErrorMessage("You must be logged in to add a flight.");
      return;
    }

    const departureAirportCode = form.departure_airport.trim().toUpperCase();
    const arrivalAirportCode = form.arrival_airport.trim().toUpperCase();

    const { data: selectedAirports, error: selectedAirportsError } = await supabase
  .from("airports")
  .select("iata_code, latitude, longitude, timezone")
  .in("iata_code", [departureAirportCode, arrivalAirportCode]);

if (selectedAirportsError) {
  setIsLoading(false);
  setErrorMessage(selectedAirportsError.message);
  return;
}

const departureAirport = selectedAirports?.find(
  (airport) => airport.iata_code === departureAirportCode
);

const arrivalAirport = selectedAirports?.find(
  (airport) => airport.iata_code === arrivalAirportCode
);

    if (!departureAirport || !arrivalAirport) {
      setIsLoading(false);
      setErrorMessage(
        "One or both airport codes were not found in the airports database."
      );
      return;
    }

    const distanceMiles = calculateDistanceMiles(
      departureAirport.latitude,
      departureAirport.longitude,
      arrivalAirport.latitude,
      arrivalAirport.longitude
    );

    const durationMinutes = calculateDurationMinutes(
      form.flight_date,
      form.departure_time,
      form.arrival_time,
      departureAirport.timezone,
      arrivalAirport.timezone
    );

    const { error } = await supabase.from("flights").insert({
      user_id: user.id,
      flight_number: form.flight_number.trim(),
      flight_date: form.flight_date,
      airline_name: form.airline_name.trim(),
      departure_airport: departureAirportCode,
      arrival_airport: arrivalAirportCode,
      departure_time: form.departure_time,
      arrival_time: form.arrival_time,
      duration_minutes: durationMinutes,
      distance_miles: distanceMiles,
      aircraft_type: form.aircraft_type.trim() || null,
      notes: form.notes.trim() || null,
    });

    setIsLoading(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setSuccessMessage("Flight saved successfully!");
    setForm(emptyFlightForm);
  }

  return (
    <form onSubmit={handleSubmit}>
      <datalist id="airport-options">
        {airports.map((airport) => (
          <option
            key={airport.iata_code}
            value={airport.iata_code}
            label={`${airport.iata_code} - ${airport.airport_name}${
              airport.city ? `, ${airport.city}` : ""
            }`}
          />
        ))}
      </datalist>

      <div className="grid gap-5 p-6 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="flight_number" className={labelClassName}>
            Flight Number
          </label>
          <input
            id="flight_number"
            type="text"
            required
            placeholder="e.g. TK10"
            value={form.flight_number}
            onChange={(e) => {
              const value = e.target.value.toUpperCase();
            
              updateField("flight_number", value);
              detectAirline(value);
            }}
            className={inputClassName}
          />
        </div>

        <div className="space-y-2">
  <label htmlFor="flight_date" className={labelClassName}>
    Flight Date
  </label>

  <DatePicker
    selected={dateStringToDate(form.flight_date)}
    onChange={(date: Date | null) =>
      updateField("flight_date", dateToDateString(date))
    }
    dateFormat="MMMM d, yyyy"
    placeholderText="Select flight date"
    showMonthDropdown
    showYearDropdown
    dropdownMode="select"
    wrapperClassName="w-full"
    className={inputClassName}
    popperClassName="flightloggy-datepicker"
  />
</div>

<div className="sm:col-span-2">
  <SimpleCombobox
    label="Airline Name"
    value={form.airline_name}
    options={airlineOptions}
    placeholder="e.g. Turkish Airlines"
    onChange={(value) => updateField("airline_name", value)}
  />
</div>

        <AirportCombobox
          label="Departure Airport (IATA)"
          value={form.departure_airport}
          onChange={(value) => updateField("departure_airport", value)}
          placeholder="Search departure airport"
        />

        <AirportCombobox
          label="Arrival Airport (IATA)"
          value={form.arrival_airport}
          onChange={(value) => updateField("arrival_airport", value)}
          placeholder="Search arrival airport"
        />

<div className="space-y-2">
  <label htmlFor="departure_time" className={labelClassName}>
    Departure Time
  </label>

  <DatePicker
    selected={timeStringToDate(form.departure_time)}
    onChange={(date: Date | null) =>
      updateField("departure_time", dateToTimeString(date))
    }
    showTimeSelect
    showTimeSelectOnly
    timeIntervals={5}
    timeCaption="Time"
    timeFormat="HH:mm"
    dateFormat="HH:mm"
    placeholderText="Select departure time"
    wrapperClassName="w-full"
    className={inputClassName}
    popperClassName="flightloggy-datepicker"
  />
</div>

<div className="space-y-2">
  <label htmlFor="arrival_time" className={labelClassName}>
    Arrival Time
  </label>

  <DatePicker
    selected={timeStringToDate(form.arrival_time)}
    onChange={(date: Date | null) =>
      updateField("arrival_time", dateToTimeString(date))
    }
    showTimeSelect
    showTimeSelectOnly
    timeIntervals={5}
    timeCaption="Time"
    timeFormat="HH:mm"
    dateFormat="HH:mm"
    placeholderText="Select arrival time"
    wrapperClassName="w-full"
    className={inputClassName}
    popperClassName="flightloggy-datepicker"
  />
</div>

<div className="sm:col-span-2">
  <SimpleCombobox
    label="Aircraft Type"
    value={form.aircraft_type}
    options={aircraftTypes}
    placeholder="e.g. Boeing 787-9"
    onChange={(value) => updateField("aircraft_type", value)}
  />
</div>

        <div className="space-y-2 sm:col-span-2">
          <label htmlFor="notes" className={labelClassName}>
            Notes
          </label>
          <textarea
            id="notes"
            rows={4}
            placeholder="Optional notes about this flight..."
            value={form.notes}
            onChange={(e) => updateField("notes", e.target.value)}
            className={`${inputClassName} resize-none`}
          />
        </div>
      </div>

      {(successMessage || errorMessage) && (
        <div className="px-6 pb-2">
          {successMessage && (
            <p className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
              {successMessage}
            </p>
          )}
          {errorMessage && (
            <p className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {errorMessage}
            </p>
          )}
        </div>
      )}

      <div className="border-t border-white/10 px-6 py-4">
        <button
          type="submit"
          disabled={isLoading || loadingAirports}
          className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.02] hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {isLoading ? "Saving..." : "Save Flight"}
        </button>
      </div>
    </form>
  );
}
