"use client";

import { AirportCombobox } from "@/components/airport-combobox";
import { useState } from "react";
import { ChevronDown, Save } from "lucide-react";
import { dateToDateString } from "@/lib/date";
import { calculateDurationMinutes } from "@/lib/duration";
import { createClient } from "@/lib/supabase/client";
import {
  cabinClasses,
  emptyFlightForm,
  flightToForm,
  type Flight,
  type FlightFormData,
} from "@/lib/types/flight";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { airlines, getAirlineNameFromFlightNumber } from "@/lib/data/airlines";
import { aircraftTypes } from "@/lib/data/aircraft-types";
import { popularAircraft, popularAirlines, popularFirst } from "@/lib/data/popular";
import { SimpleCombobox } from "@/components/simple-combobox";

const airlineOptions = popularFirst(
  airlines.map((airline) => airline.name),
  popularAirlines
);
const aircraftOptions = popularFirst(aircraftTypes, popularAircraft);

const inputClassName =
  "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-slate-300 placeholder:text-slate-500 focus:border-sky-400/50 focus:outline-none focus:ring-1 focus:ring-sky-400/30";

const labelClassName = "text-sm font-medium text-sky-200/80";

function dateStringToDate(value: string) {
  if (!value) return null;
  return new Date(`${value}T12:00:00`);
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

type FlightFormProps = {
  /** The flight to change. Without it, the form adds a new one. */
  flight?: Flight;
  onSaved?: (flight: Flight) => void;
  onCancel?: () => void;
};

export function FlightForm({ flight, onSaved, onCancel }: FlightFormProps) {
  const [form, setForm] = useState<FlightFormData>(() =>
    flight ? flightToForm(flight) : emptyFlightForm
  );
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(
    Boolean(flight?.seat || flight?.cabin_class || flight?.tail_number)
  );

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
    setSuccessMessage(null);
    setErrorMessage(null);

    if (!form.flight_date || !form.departure_time || !form.arrival_time) {
      setErrorMessage("Choose the flight date, departure time and arrival time.");
      return;
    }

    setIsLoading(true);

    const supabase = createClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      setIsLoading(false);
      setErrorMessage("You must be logged in to save a flight.");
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

    const values = {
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
      seat: form.seat.trim().toUpperCase() || null,
      cabin_class: form.cabin_class || null,
      tail_number: form.tail_number.trim().toUpperCase() || null,
    };

    const flights = supabase.from("flights");
    const { data: savedFlight, error } = await (flight
      ? flights.update(values).eq("id", flight.id)
      : flights.insert({ ...values, user_id: user.id })
    )
      .select()
      .single();

    setIsLoading(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    if (!flight) {
      setSuccessMessage("Flight saved successfully!");
      setForm(emptyFlightForm);
    }

    onSaved?.(savedFlight);
  }

  return (
    <form onSubmit={handleSubmit}>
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
    options={aircraftOptions}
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

        <div className="sm:col-span-2">
          <button
            type="button"
            aria-expanded={detailsOpen}
            aria-controls="more-details"
            onClick={() => setDetailsOpen((open) => !open)}
            className="inline-flex items-center gap-2 text-sm font-medium text-sky-300 transition hover:text-sky-200"
          >
            <ChevronDown
              className={`h-4 w-4 transition-transform ${detailsOpen ? "rotate-180" : ""}`}
            />
            Seat, class and tail number
            <span className="font-normal text-slate-500">(optional)</span>
          </button>

          {detailsOpen && (
            <div id="more-details" className="mt-4 grid gap-5 sm:grid-cols-3">
              <div className="space-y-2">
                <label htmlFor="seat" className={labelClassName}>
                  Seat
                </label>
                <input
                  id="seat"
                  type="text"
                  maxLength={10}
                  placeholder="e.g. 12A"
                  value={form.seat}
                  onChange={(e) => updateField("seat", e.target.value.toUpperCase())}
                  className={inputClassName}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="cabin_class" className={labelClassName}>
                  Class
                </label>
                <select
                  id="cabin_class"
                  value={form.cabin_class}
                  onChange={(e) => updateField("cabin_class", e.target.value)}
                  className="select-field"
                >
                  <option value="">Not set</option>
                  {cabinClasses.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label htmlFor="tail_number" className={labelClassName}>
                  Tail number
                </label>
                <input
                  id="tail_number"
                  type="text"
                  maxLength={12}
                  placeholder="e.g. TC-LGA"
                  value={form.tail_number}
                  onChange={(e) => updateField("tail_number", e.target.value.toUpperCase())}
                  className={inputClassName}
                />
              </div>
            </div>
          )}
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

      <div className="flex flex-wrap gap-3 border-t border-white/10 px-6 py-4">
        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.02] hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {isLoading ? "Saving..." : flight ? "Save changes" : "Save Flight"}
        </button>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="rounded-xl border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-semibold text-slate-300 transition hover:bg-white/10 disabled:opacity-60"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
