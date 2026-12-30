/** A made-up traveler for the home page. The flights are plausible, but nobody took them. */
import type { AchievementFlight } from "../achievements.ts";
import { calculateDistanceMiles } from "../distance.ts";

export type SampleAirport = {
  iata_code: string;
  airport_name: string;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
};

const airports: Record<string, SampleAirport> = Object.fromEntries(
  (
    [
      ["ADB", "Adnan Menderes International Airport", "Gaziemir", "TR", 38.292, 27.157],
      ["ADD", "Addis Ababa Bole International Airport", "Addis Ababa", "ET", 8.978, 38.799],
      ["AKL", "Auckland International Airport", "Auckland", "NZ", -37.012, 174.786],
      ["AMS", "Amsterdam Airport Schiphol", "Amsterdam", "NL", 52.309, 4.764],
      ["ASR", "Kayseri Erkilet International Airport", "Kayseri", "TR", 38.77, 35.495],
      ["ATH", "Athens Eleftherios Venizelos International Airport", "Spata-Artemida", "GR", 37.936, 23.945],
      ["ATL", "Hartsfield Jackson Atlanta International Airport", "Atlanta", "US", 33.637, -84.428],
      ["AUS", "Austin Bergstrom International Airport", "Austin", "US", 30.198, -97.662],
      ["AYT", "Antalya International Airport", "Antalya", "TR", 36.899, 30.801],
      ["BCN", "Josep Tarradellas Barcelona-El Prat Airport", "Barcelona", "ES", 41.297, 2.078],
      ["BKK", "Suvarnabhumi Airport", "Bangkok", "TH", 13.681, 100.747],
      ["BOS", "Boston Logan International Airport", "Boston", "US", 42.362, -71.008],
      ["CAI", "Cairo International Airport", "Cairo", "EG", 30.112, 31.397],
      ["CDG", "Charles de Gaulle International Airport", "Paris (Roissy-en-France, Val-d'Oise)", "FR", 49.009, 2.554],
      ["CPH", "Copenhagen Kastrup Airport", "Copenhagen", "DK", 55.618, 12.656],
      ["CUN", "Cancún International Airport", "Cancún", "MX", 21.041, -86.873],
      ["DEN", "Denver International Airport", "Denver", "US", 39.86, -104.674],
      ["DFW", "Dallas Fort Worth International Airport", "Dallas-Fort Worth", "US", 32.897, -97.038],
      ["DOH", "Hamad International Airport", "Doha", "QA", 25.273, 51.608],
      ["DXB", "Dubai International Airport", "Dubai", "AE", 25.25, 55.371],
      ["EDI", "Edinburgh Airport", "Edinburgh", "GB", 55.95, -3.372],
      ["ESB", "Esenboğa International Airport", "Ankara", "TR", 40.128, 32.995],
      ["FCO", "Rome–Fiumicino Leonardo da Vinci International Airport", "Rome", "IT", 41.805, 12.252],
      ["FRA", "Frankfurt Main Airport", "Frankfurt am Main", "DE", 50.027, 8.558],
      ["GRU", "São Paulo/Guarulhos–Governor André Franco Montoro International Airport", "São Paulo", "BR", -23.431, -46.47],
      ["GVA", "Geneva International Airport", "Geneva", "CH", 46.238, 6.109],
      ["HKG", "Hong Kong International Airport", "Hong Kong", "HK", 22.312, 113.915],
      ["HND", "Tokyo Haneda International Airport", "Tokyo", "JP", 35.55, 139.787],
      ["IAH", "George Bush Intercontinental Airport", "Houston", "US", 29.984, -95.341],
      ["IST", "İstanbul Airport", "Istanbul", "TR", 41.275, 28.732],
      ["JFK", "John F. Kennedy International Airport", "New York", "US", 40.639, -73.779],
      ["JNB", "O.R. Tambo International Airport", "Johannesburg", "ZA", -26.14, 28.247],
      ["LAS", "Harry Reid International Airport", "Las Vegas", "US", 36.083, -115.152],
      ["LAX", "Los Angeles International Airport", "Los Angeles", "US", 33.943, -118.408],
      ["LHR", "London Heathrow Airport", "London", "GB", 51.471, -0.46],
      ["LIM", "Jorge Chávez International Airport", "Lima", "PE", -12.022, -77.114],
      ["MAD", "Adolfo Suárez Madrid–Barajas Airport", "Madrid", "ES", 40.493, -3.572],
      ["MEX", "Mexico City Benito Juárez International Airport", "Mexico City", "MX", 19.436, -99.07],
      ["MIA", "Miami International Airport", "Miami", "US", 25.796, -80.29],
      ["MUC", "Munich Airport", "Munich", "DE", 48.354, 11.786],
      ["NCE", "Nice-Côte d'Azur Airport", "Nice, Alpes-Maritimes", "FR", 43.658, 7.216],
      ["ORD", "Chicago O'Hare International Airport", "Chicago", "US", 41.979, -87.905],
      ["OSL", "Oslo-Gardermoen International Airport", "Oslo (Gardermoen)", "NO", 60.194, 11.1],
      ["RIX", "Riga International Airport", "Riga", "LV", 56.921, 23.971],
      ["SAW", "Istanbul Sabiha Gökçen International Airport", "Pendik, Istanbul", "TR", 40.899, 29.309],
      ["SCL", "Comodoro Arturo Merino Benítez International Airport", "Santiago", "CL", -33.393, -70.786],
      ["SEA", "Seattle–Tacoma International Airport", "Seattle", "US", 47.448, -122.31],
      ["SFO", "San Francisco International Airport", "San Francisco", "US", 37.62, -122.375],
      ["SIN", "Singapore Changi Airport", "Singapore", "SG", 1.35, 103.994],
      ["SYD", "Sydney Kingsford Smith International Airport", "Sydney (Mascot)", "AU", -33.946, 151.177],
      ["YYZ", "Toronto Pearson International Airport", "Toronto", "CA", 43.676, -79.629],
      ["ZRH", "Zürich Airport", "Zurich", "CH", 47.458, 8.548],
    ] as const
  ).map(([iata_code, airport_name, city, country, latitude, longitude]) => [
    iata_code,
    { iata_code, airport_name, city, country, latitude, longitude },
  ])
);

type Extra = { cabin?: "premium_economy" | "business" | "first"; tail?: string };

/** Date, local departure time, from, to, minutes, airline and aircraft. */
const rows: [string, string, string, string, number, string, string, Extra?][] = [
  ["2022-01-14", "08:30", "IST", "ESB", 65, "Turkish Airlines", "Boeing 737-800"],
  ["2022-01-16", "11:35", "ESB", "IST", 65, "Turkish Airlines", "Boeing 737-800"],
  ["2022-03-05", "06:10", "SAW", "ADB", 65, "Pegasus Airlines", "Airbus A320neo"],
  ["2022-03-07", "14:15", "ADB", "SAW", 65, "Pegasus Airlines", "Airbus A320neo"],
  ["2022-05-20", "07:45", "IST", "LHR", 225, "Turkish Airlines", "Airbus A321"],
  ["2022-05-23", "07:30", "LHR", "EDI", 80, "British Airways", "Airbus A319"],
  ["2022-05-25", "08:50", "EDI", "LHR", 80, "British Airways", "Airbus A320"],
  ["2022-05-25", "14:10", "LHR", "IST", 210, "Turkish Airlines", "Airbus A330-300"],
  ["2022-07-08", "05:55", "SAW", "AYT", 75, "AJet", "Boeing 737-800"],
  ["2022-07-15", "08:10", "AYT", "SAW", 75, "AJet", "Boeing 737-800"],
  ["2022-08-22", "13:50", "IST", "DFW", 795, "Turkish Airlines", "Boeing 787-9", { tail: "TC-LLA" }],
  ["2022-09-03", "21:05", "DFW", "IST", 730, "Turkish Airlines", "Boeing 787-9", { tail: "TC-LLA" }],
  ["2022-12-18", "14:20", "IST", "DFW", 795, "Turkish Airlines", "Boeing 787-9", { cabin: "premium_economy" }],
  ["2023-01-10", "09:15", "DFW", "LAX", 195, "American Airlines", "Airbus A321"],
  ["2023-01-13", "10:30", "LAX", "DFW", 195, "American Airlines", "Airbus A321"],
  ["2023-02-17", "07:05", "AUS", "DEN", 135, "Southwest Airlines", "Boeing 737-700"],
  ["2023-02-19", "10:20", "DEN", "AUS", 135, "Southwest Airlines", "Boeing 737 MAX 8"],
  ["2023-03-10", "06:20", "DFW", "ORD", 140, "American Airlines", "Boeing 737-800"],
  ["2023-03-12", "21:40", "ORD", "DEN", 150, "United Airlines", "Boeing 737 MAX 9"],
  ["2023-03-14", "19:10", "DEN", "DFW", 120, "United Airlines", "Airbus A319"],
  ["2023-05-12", "20:40", "DFW", "IST", 730, "Turkish Airlines", "Boeing 787-9", { cabin: "business" }],
  ["2023-05-17", "16:50", "IST", "ATH", 80, "Turkish Airlines", "Airbus A321"],
  ["2023-05-20", "18:10", "ATH", "IST", 80, "Turkish Airlines", "Airbus A321neo"],
  ["2023-05-28", "17:30", "IST", "FCO", 145, "Turkish Airlines", "Airbus A321neo"],
  ["2023-06-01", "07:55", "FCO", "IST", 145, "Turkish Airlines", "Airbus A321"],
  ["2023-06-14", "08:20", "IST", "ASR", 85, "Turkish Airlines", "Boeing 737-800"],
  ["2023-06-17", "07:45", "ASR", "IST", 85, "Turkish Airlines", "Boeing 737-800"],
  ["2023-07-04", "07:10", "IST", "DFW", 795, "Turkish Airlines", "Boeing 787-9"],
  ["2023-09-01", "08:00", "DFW", "ATL", 130, "Delta Air Lines", "Boeing 717-200"],
  ["2023-09-01", "13:10", "ATL", "MIA", 115, "Delta Air Lines", "Boeing 757-200"],
  ["2023-09-01", "17:05", "MIA", "CUN", 105, "American Airlines", "Boeing 737-800"],
  ["2023-09-04", "19:50", "CUN", "DFW", 170, "American Airlines", "Boeing 737-800"],
  ["2023-10-13", "11:30", "AUS", "BOS", 225, "JetBlue", "Airbus A320"],
  ["2023-10-15", "18:15", "BOS", "JFK", 60, "JetBlue", "Embraer E190"],
  ["2023-10-17", "17:15", "JFK", "AUS", 220, "JetBlue", "Airbus A320"],
  ["2023-11-21", "09:40", "DFW", "SEA", 235, "American Airlines", "Boeing 737-800"],
  ["2023-11-25", "15:35", "SEA", "SFO", 125, "Delta Air Lines", "Airbus A220-300"],
  ["2023-11-27", "08:40", "SFO", "DFW", 225, "United Airlines", "Boeing 737-800"],
  ["2024-01-05", "17:25", "DFW", "LHR", 565, "American Airlines", "Boeing 777-300ER"],
  ["2024-01-08", "20:50", "LHR", "CDG", 65, "British Airways", "Airbus A320neo"],
  ["2024-01-11", "22:55", "CDG", "AMS", 70, "Air France", "Airbus A220-300"],
  ["2024-01-14", "07:05", "AMS", "ZRH", 85, "KLM", "Embraer E190"],
  ["2024-01-16", "07:30", "ZRH", "GVA", 55, "Swiss International Air Lines", "Airbus A220-300"],
  ["2024-01-18", "06:25", "GVA", "FRA", 75, "Swiss International Air Lines", "Airbus A320"],
  ["2024-01-19", "07:40", "FRA", "JFK", 505, "Lufthansa", "Boeing 747-8", { cabin: "business" }],
  ["2024-01-20", "06:05", "JFK", "DFW", 215, "American Airlines", "Boeing 737-800"],
  ["2024-03-08", "10:10", "DFW", "LAS", 170, "American Airlines", "Airbus A321"],
  ["2024-03-10", "16:00", "LAS", "DFW", 170, "American Airlines", "Airbus A321"],
  ["2024-04-19", "07:00", "DFW", "MEX", 155, "American Airlines", "Boeing 737-800"],
  ["2024-04-22", "12:35", "MEX", "DFW", 155, "American Airlines", "Boeing 737-800"],
  ["2024-05-14", "20:40", "DFW", "IST", 730, "Turkish Airlines", "Boeing 777-300ER"],
  ["2024-05-20", "16:50", "IST", "DXB", 245, "Emirates", "Boeing 777-300ER"],
  ["2024-05-22", "21:55", "DXB", "SIN", 440, "Emirates", "Airbus A380-800"],
  ["2024-05-27", "09:15", "SIN", "HKG", 215, "Singapore Airlines", "Boeing 787-10"],
  ["2024-05-30", "07:50", "HKG", "HND", 235, "Cathay Pacific", "Airbus A330-300"],
  ["2024-06-04", "07:45", "HND", "BKK", 380, "All Nippon Airways", "Boeing 787-9"],
  ["2024-06-07", "12:05", "BKK", "IST", 600, "Turkish Airlines", "Airbus A350-900"],
  ["2024-06-16", "07:05", "IST", "DFW", 795, "Turkish Airlines", "Airbus A350-900"],
  ["2024-08-16", "06:30", "DFW", "IAH", 65, "American Airlines", "Bombardier CRJ900"],
  ["2024-08-18", "19:35", "IAH", "DFW", 65, "United Airlines", "Boeing 737-700"],
  ["2024-10-04", "19:10", "DFW", "DOH", 915, "Qatar Airways", "Airbus A350-1000", { cabin: "business" }],
  ["2024-10-07", "10:25", "DOH", "IST", 245, "Qatar Airways", "Boeing 787-8"],
  ["2024-10-13", "20:30", "IST", "MUC", 160, "Lufthansa", "Airbus A321neo"],
  ["2024-10-15", "22:10", "MUC", "BCN", 125, "Lufthansa", "Airbus A320"],
  ["2024-10-18", "22:15", "BCN", "LHR", 130, "British Airways", "Airbus A320"],
  ["2024-10-19", "19:25", "LHR", "DFW", 610, "American Airlines", "Boeing 777-300ER"],
  ["2024-12-19", "20:40", "DFW", "IST", 730, "Turkish Airlines", "Airbus A350-900"],
  ["2025-01-03", "11:50", "IST", "DFW", 795, "Turkish Airlines", "Boeing 787-9"],
  ["2025-01-24", "08:25", "DFW", "BOS", 210, "Delta Air Lines", "Airbus A319"],
  ["2025-01-26", "14:55", "BOS", "DFW", 225, "Delta Air Lines", "Airbus A319"],
  ["2025-02-28", "23:15", "DFW", "GRU", 605, "American Airlines", "Boeing 777-200ER"],
  ["2025-03-05", "06:20", "GRU", "SCL", 235, "LATAM Airlines", "Boeing 787-9"],
  ["2025-03-08", "18:15", "SCL", "LIM", 220, "LATAM Airlines", "Airbus A321"],
  ["2025-03-11", "19:55", "LIM", "MIA", 355, "LATAM Airlines", "Boeing 767-300"],
  ["2025-03-12", "07:50", "MIA", "DFW", 180, "American Airlines", "Airbus A321"],
  ["2025-04-11", "08:15", "DFW", "SFO", 225, "American Airlines", "Airbus A321"],
  ["2025-04-12", "06:00", "SFO", "SIN", 975, "Singapore Airlines", "Airbus A350-900", { cabin: "premium_economy" }],
  ["2025-04-16", "07:15", "SIN", "SYD", 470, "Singapore Airlines", "Airbus A380-800"],
  ["2025-04-20", "17:05", "SYD", "AKL", 210, "Qantas", "Boeing 737-800"],
  ["2025-04-24", "16:35", "AKL", "SYD", 210, "Qantas", "Boeing 737-800"],
  ["2025-04-25", "18:05", "SYD", "LAX", 945, "Qantas", "Airbus A380-800"],
  ["2025-04-25", "20:50", "LAX", "DFW", 195, "American Airlines", "Airbus A321"],
  ["2025-06-20", "20:40", "DFW", "IST", 730, "Turkish Airlines", "Boeing 787-9"],
  ["2025-06-27", "12:50", "IST", "CAI", 135, "Turkish Airlines", "Airbus A321neo"],
  ["2025-07-01", "08:05", "CAI", "ADD", 205, "Ethiopian Airlines", "Boeing 787-8"],
  ["2025-07-03", "13:30", "ADD", "JNB", 345, "Ethiopian Airlines", "Airbus A350-900"],
  ["2025-07-07", "22:15", "JNB", "IST", 555, "Turkish Airlines", "Airbus A350-900"],
  ["2025-07-12", "07:30", "IST", "CPH", 195, "Turkish Airlines", "Airbus A321neo"],
  ["2025-07-14", "07:45", "CPH", "OSL", 75, "SAS", "Airbus A320neo"],
  ["2025-07-16", "21:00", "OSL", "RIX", 100, "airBaltic", "Airbus A220-300"],
  ["2025-07-19", "07:40", "RIX", "IST", 175, "airBaltic", "Airbus A220-300"],
  ["2025-07-24", "10:35", "IST", "DFW", 795, "Turkish Airlines", "Boeing 777-300ER"],
  ["2025-09-12", "12:05", "DFW", "YYZ", 190, "American Airlines", "Airbus A319"],
  ["2025-09-15", "08:15", "YYZ", "DFW", 190, "American Airlines", "Airbus A319"],
  ["2025-11-07", "07:20", "AUS", "LAS", 175, "Southwest Airlines", "Boeing 737-700"],
  ["2025-11-09", "15:15", "LAS", "AUS", 175, "Southwest Airlines", "Boeing 737 MAX 8"],
  ["2026-01-16", "21:35", "DFW", "CDG", 585, "Air France", "Boeing 787-9"],
  ["2026-01-19", "16:20", "CDG", "NCE", 90, "Air France", "Airbus A321"],
  ["2026-01-22", "15:50", "NCE", "CDG", 90, "Air France", "Airbus A320"],
  ["2026-01-24", "08:20", "CDG", "AMS", 70, "KLM", "Boeing 737-800"],
  ["2026-01-26", "21:30", "AMS", "YYZ", 490, "KLM", "Boeing 787-9"],
  ["2026-01-29", "07:40", "YYZ", "DFW", 190, "American Airlines", "Airbus A319"],
  ["2026-03-13", "09:50", "DFW", "DEN", 120, "United Airlines", "Boeing 737 MAX 9"],
  ["2026-03-15", "10:50", "DEN", "IAH", 145, "United Airlines", "Airbus A321neo"],
  ["2026-03-16", "16:15", "IAH", "AUS", 55, "Southwest Airlines", "Boeing 737-700"],
  ["2026-05-15", "20:40", "DFW", "IST", 730, "Turkish Airlines", "Airbus A350-900", { cabin: "business" }],
  ["2026-05-22", "07:50", "IST", "MAD", 240, "Turkish Airlines", "Airbus A330-900neo"],
  ["2026-05-26", "07:50", "MAD", "IST", 225, "Turkish Airlines", "Airbus A321neo"],
  ["2026-05-28", "14:35", "SAW", "AYT", 75, "Pegasus Airlines", "Airbus A321neo"],
  ["2026-06-04", "17:50", "AYT", "SAW", 75, "Pegasus Airlines", "Airbus A321neo"],
  ["2026-06-07", "07:05", "IST", "ADB", 65, "Turkish Airlines", "Boeing 737-800"],
  ["2026-06-11", "07:10", "ADB", "IST", 65, "Turkish Airlines", "Boeing 737-800"],
  ["2026-06-17", "14:15", "IST", "DFW", 795, "Turkish Airlines", "Boeing 787-9"],
  ["2026-08-07", "08:40", "AUS", "JFK", 205, "JetBlue", "Airbus A321neo"],
  ["2026-08-10", "11:05", "JFK", "AUS", 220, "JetBlue", "Airbus A320"],
  ["2026-10-02", "18:05", "DFW", "FRA", 605, "Lufthansa", "Airbus A340-600"],
  ["2026-10-06", "08:10", "FRA", "ZRH", 60, "Swiss International Air Lines", "Airbus A220-300"],
  ["2026-10-09", "07:10", "ZRH", "ORD", 575, "Swiss International Air Lines", "Boeing 777-300ER", { cabin: "first" }],
  ["2026-10-10", "15:45", "ORD", "DFW", 140, "American Airlines", "Boeing 737-800"],
  ["2026-11-20", "07:10", "DFW", "MIA", 180, "American Airlines", "Boeing 737-800"],
  ["2026-11-23", "09:10", "MIA", "DFW", 180, "American Airlines", "Boeing 737-800"],
  ["2026-12-15", "20:40", "DFW", "IST", 730, "Turkish Airlines", "Boeing 787-9"],
];

export const sampleFlights = rows.map(
  ([flight_date, departure_time, from, to, duration_minutes, airline_name, aircraft_type, extra]) => ({
    flight_date,
    departure_time,
    departure_airport: from,
    arrival_airport: to,
    duration_minutes,
    distance_miles: calculateDistanceMiles(
      airports[from].latitude,
      airports[from].longitude,
      airports[to].latitude,
      airports[to].longitude
    ),
    airline_name,
    aircraft_type,
    cabin_class: extra?.cabin ?? null,
    tail_number: extra?.tail ?? null,
  })
) satisfies AchievementFlight[];

export const sampleCountries = Object.fromEntries(
  Object.values(airports).map((airport) => [airport.iata_code, airport.country])
);

/** Each route once, whichever way it was flown. */
export const sampleRoutes = Array.from(
  new Map(
    rows.map(([, , from, to]) => {
      const [a, b] = [from, to].sort();
      return [`${a}-${b}`, { id: `${a}-${b}`, from: airports[a], to: airports[b] }];
    })
  ).values()
);
