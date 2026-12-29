export type Flight = {
  id: string;
  flight_number: string | null;
  flight_date: string | null;
  airline_name: string | null;
  departure_airport: string | null;
  arrival_airport: string | null;
  departure_time: string | null;
  arrival_time: string | null;
  duration_minutes: number | null;
  distance_miles: number | null;
  aircraft_type: string | null;
  notes: string | null;
  seat: string | null;
  cabin_class: string | null;
  tail_number: string | null;
};

export type FlightFormData = {
  flight_number: string;
  flight_date: string;
  airline_name: string;
  departure_airport: string;
  arrival_airport: string;
  departure_time: string;
  arrival_time: string;
  aircraft_type: string;
  notes: string;
  seat: string;
  cabin_class: string;
  tail_number: string;
};

export const emptyFlightForm: FlightFormData = {
  flight_number: "",
  flight_date: "",
  airline_name: "",
  departure_airport: "",
  arrival_airport: "",
  departure_time: "",
  arrival_time: "",
  aircraft_type: "",
  notes: "",
  seat: "",
  cabin_class: "",
  tail_number: "",
};

export function flightToForm(flight: Flight): FlightFormData {
  const form = { ...emptyFlightForm };

  for (const field of Object.keys(form) as (keyof FlightFormData)[]) {
    form[field] = flight[field] || "";
  }

  return form;
}

/** The values allowed by the check on flights.cabin_class. */
export const cabinClasses = [
  { value: "economy", label: "Economy" },
  { value: "premium_economy", label: "Premium economy" },
  { value: "business", label: "Business" },
  { value: "first", label: "First" },
];

export function getCabinClassLabel(value: string | null) {
  return cabinClasses.find((item) => item.value === value)?.label ?? null;
}
