"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Airport = {
  iata_code: string;
  airport_name: string;
  city: string | null;
  country: string | null;
};

type AirportComboboxProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
};

export function AirportCombobox({
  label,
  value,
  onChange,
  placeholder = "e.g. IST",
}: AirportComboboxProps) {
  const [query, setQuery] = useState(value);
  const [airports, setAirports] = useState<Airport[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setQuery(value);
  }, [value]);

  useEffect(() => {
    async function searchAirports() {
      const cleanedQuery = query.trim().toUpperCase();

      if (cleanedQuery.length < 1) {
        setAirports([]);
        return;
      }

      setLoading(true);

      const supabase = createClient();

      const { data } = await supabase
        .from("airports")
        .select("iata_code, airport_name, city, country")
        .or(
          `iata_code.ilike.%${cleanedQuery}%,airport_name.ilike.%${cleanedQuery}%,city.ilike.%${cleanedQuery}%`
        )
        .limit(8);

      setAirports(data || []);
      setLoading(false);
    }

    const timer = setTimeout(searchAirports, 250);

    return () => clearTimeout(timer);
  }, [query]);

  function selectAirport(iataCode: string) {
    onChange(iataCode);
    setQuery(iataCode);
    setIsOpen(false);
  }

  return (
    <div className="relative space-y-2">
      <label className="text-sm font-medium text-sky-200/80">{label}</label>

      <input
        type="text"
        required
        maxLength={40}
        placeholder={placeholder}
        value={query}
        onFocus={() => setIsOpen(true)}
        onBlur={() => setIsOpen(false)}
        onChange={(e) => {
          const newValue = e.target.value.toUpperCase();
          setQuery(newValue);
          onChange(newValue);
          setIsOpen(true);
        }}
        className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-slate-300 placeholder:text-slate-500 focus:border-sky-400/50 focus:outline-none focus:ring-1 focus:ring-sky-400/30"
      />

      {isOpen && query && (
        <div
          // Keeps the focus in the input, so choosing an airport does not close the list first.
          onMouseDown={(e) => e.preventDefault()}
          className="absolute z-50 max-h-72 w-full overflow-y-auto rounded-xl border border-white/10 bg-slate-950 shadow-2xl"
        >
          {loading ? (
            <div className="p-3 text-sm text-slate-400">Searching...</div>
          ) : airports.length === 0 ? (
            <div className="p-3 text-sm text-slate-400">No airports found.</div>
          ) : (
            airports.map((airport) => (
              <button
                key={airport.iata_code}
                type="button"
                onClick={() => selectAirport(airport.iata_code)}
                className="block w-full border-b border-white/5 px-4 py-3 text-left text-sm hover:bg-white/10"
              >
                <div className="font-semibold text-white">
                  {airport.iata_code} - {airport.airport_name}
                </div>
                <div className="text-xs text-slate-400">
                  {[airport.city, airport.country].filter(Boolean).join(", ")}
                </div>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
