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
};
