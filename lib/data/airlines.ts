import { moreAirlines } from "./more-airlines.ts";

export type Airline = {
  name: string;
  code: string;
  aliases?: string[];
};

export const airlines: Airline[] = [
  // Türkiye
  {
    name: "Turkish Airlines",
    code: "TK",
    aliases: ["THY", "Turkish", "Türk Hava Yolları", "Turk Hava Yollari"],
  },
  {
    name: "AJet",
    code: "VF",
    aliases: ["AnadoluJet", "Anadolu Jet"],
  },
  {
    name: "Pegasus Airlines",
    code: "PC",
    aliases: ["Pegasus"],
  },

  // United States
  {
    name: "American Airlines",
    code: "AA",
    aliases: ["American"],
  },
  {
    name: "Delta Air Lines",
    code: "DL",
    aliases: ["Delta", "Delta Airlines"],
  },
  {
    name: "United Airlines",
    code: "UA",
    aliases: ["United"],
  },
  {
    name: "Southwest Airlines",
    code: "WN",
    aliases: ["Southwest"],
  },
  {
    name: "JetBlue",
    code: "B6",
    aliases: ["JetBlue Airways"],
  },
  {
    name: "Alaska Airlines",
    code: "AS",
  },
  {
    name: "Spirit Airlines",
    code: "NK",
    aliases: ["Spirit"],
  },
  {
    name: "Frontier Airlines",
    code: "F9",
    aliases: ["Frontier"],
  },
  {
    name: "Hawaiian Airlines",
    code: "HA",
    aliases: ["Hawaiian"],
  },

  // Europe
  {
    name: "Lufthansa",
    code: "LH",
  },
  {
    name: "Swiss International Air Lines",
    code: "LX",
    aliases: ["Swiss", "SWISS"],
  },
  {
    name: "Austrian Airlines",
    code: "OS",
    aliases: ["Austrian"],
  },
  {
    name: "Brussels Airlines",
    code: "SN",
  },
  {
    name: "KLM",
    code: "KL",
    aliases: ["KLM Royal Dutch Airlines"],
  },
  {
    name: "Air France",
    code: "AF",
  },
  {
    name: "British Airways",
    code: "BA",
  },
  {
    name: "Iberia",
    code: "IB",
  },
  {
    name: "Vueling",
    code: "VY",
  },
  {
    name: "ITA Airways",
    code: "AZ",
    aliases: ["Alitalia"],
  },
  {
    name: "SAS",
    code: "SK",
    aliases: ["Scandinavian Airlines"],
  },
  {
    name: "Finnair",
    code: "AY",
  },
  {
    name: "LOT Polish Airlines",
    code: "LO",
    aliases: ["LOT"],
  },
  {
    name: "TAP Air Portugal",
    code: "TP",
    aliases: ["TAP"],
  },
  {
    name: "easyJet",
    code: "U2",
    aliases: ["EasyJet"],
  },
  {
    name: "Ryanair",
    code: "FR",
  },
  {
    name: "Wizz Air",
    code: "W6",
  },

  // Middle East
  {
    name: "Emirates",
    code: "EK",
  },
  {
    name: "Qatar Airways",
    code: "QR",
  },
  {
    name: "Etihad Airways",
    code: "EY",
    aliases: ["Etihad"],
  },
  {
    name: "Saudia",
    code: "SV",
    aliases: ["Saudi Arabian Airlines"],
  },
  {
    name: "flydubai",
    code: "FZ",
    aliases: ["FlyDubai"],
  },
  {
    name: "Kuwait Airways",
    code: "KU",
  },
  {
    name: "Oman Air",
    code: "WY",
  },

  // Asia
  {
    name: "Singapore Airlines",
    code: "SQ",
  },
  {
    name: "Cathay Pacific",
    code: "CX",
  },
  {
    name: "All Nippon Airways",
    code: "NH",
    aliases: ["ANA"],
  },
  {
    name: "Japan Airlines",
    code: "JL",
    aliases: ["JAL"],
  },
  {
    name: "Korean Air",
    code: "KE",
  },
  {
    name: "Asiana Airlines",
    code: "OZ",
    aliases: ["Asiana"],
  },
  {
    name: "EVA Air",
    code: "BR",
  },
  {
    name: "China Airlines",
    code: "CI",
  },
  {
    name: "STARLUX Airlines",
    code: "JX",
    aliases: ["Starlux Airlines", "Starlux"],
  },
  {
    name: "Air China",
    code: "CA",
  },
  {
    name: "China Eastern Airlines",
    code: "MU",
    aliases: ["China Eastern"],
  },
  {
    name: "China Southern Airlines",
    code: "CZ",
    aliases: ["China Southern"],
  },
  {
    name: "Hainan Airlines",
    code: "HU",
  },
  {
    name: "Thai Airways",
    code: "TG",
  },
  {
    name: "Vietnam Airlines",
    code: "VN",
  },
  {
    name: "Malaysia Airlines",
    code: "MH",
  },
  {
    name: "Garuda Indonesia",
    code: "GA",
  },

  // Oceania
  {
    name: "Qantas",
    code: "QF",
  },
  {
    name: "Air New Zealand",
    code: "NZ",
  },

  // Canada
  {
    name: "Air Canada",
    code: "AC",
  },
  {
    name: "WestJet",
    code: "WS",
  },

  // Africa
  {
    name: "Ethiopian Airlines",
    code: "ET",
    aliases: ["Ethiopian"],
  },
  {
    name: "EgyptAir",
    code: "MS",
    aliases: ["Egypt Air"],
  },
  {
    name: "Royal Air Maroc",
    code: "AT",
  },
  {
    name: "Kenya Airways",
    code: "KQ",
  },
  // More Europe
{ name: "Condor", code: "DE" },
{ name: "Eurowings", code: "EW" },
{ name: "Discover Airlines", code: "4Y" },
{ name: "Croatia Airlines", code: "OU" },
{ name: "Air Serbia", code: "JU" },
{ name: "Aegean Airlines", code: "A3" },
{ name: "airBaltic", code: "BT", aliases: ["Air Baltic"] },
{ name: "Luxair", code: "LG" },
{ name: "Icelandair", code: "FI" },
{ name: "Norwegian", code: "DY", aliases: ["Norwegian Air Shuttle"] },
{ name: "Transavia", code: "HV" },
{ name: "Bulgaria Air", code: "FB" },
{ name: "Czech Airlines", code: "OK" },
{ name: "TAROM", code: "RO" },

// More United States
{ name: "Sun Country Airlines", code: "SY", aliases: ["Sun Country"] },
{ name: "Allegiant Air", code: "G4", aliases: ["Allegiant"] },
{ name: "Breeze Airways", code: "MX", aliases: ["Breeze"] },
{ name: "Avelo Airlines", code: "XP", aliases: ["Avelo"] },

// More Middle East
{ name: "Air Arabia", code: "G9" },
{ name: "Jazeera Airways", code: "J9" },
{ name: "Middle East Airlines", code: "ME", aliases: ["MEA"] },
{ name: "Gulf Air", code: "GF" },
{ name: "Royal Jordanian", code: "RJ" },

// More Asia
{ name: "Scoot", code: "TR" },
{ name: "Peach Aviation", code: "MM", aliases: ["Peach"] },
{ name: "Jetstar Japan", code: "GK" },
{ name: "Spring Airlines", code: "9C" },
{ name: "Juneyao Airlines", code: "HO" },
{ name: "Xiamen Airlines", code: "MF" },
{ name: "Shenzhen Airlines", code: "ZH" },
{ name: "Batik Air", code: "ID" },
{ name: "Lion Air", code: "JT" },
{ name: "Citilink", code: "QG" },
{ name: "IndiGo", code: "6E" },
{ name: "Air India", code: "AI" },
{ name: "Vistara", code: "UK" },
{ name: "Philippine Airlines", code: "PR" },
{ name: "Cebu Pacific", code: "5J" },

// More Africa
{ name: "Air Mauritius", code: "MK" },
{ name: "RwandAir", code: "WB" },
{ name: "Air Senegal", code: "HC" },
{ name: "Tunisair", code: "TU" },
{ name: "South African Airways", code: "SA" },

// Latin America
{ name: "LATAM Airlines", code: "LA", aliases: ["LATAM"] },
{ name: "GOL Linhas Aéreas", code: "G3", aliases: ["GOL", "Gol"] },
{ name: "Azul Brazilian Airlines", code: "AD", aliases: ["Azul"] },
{ name: "Aerolineas Argentinas", code: "AR", aliases: ["Aerolíneas Argentinas"] },
{ name: "Avianca", code: "AV" },
{ name: "Copa Airlines", code: "CM" },
{ name: "Aeromexico", code: "AM", aliases: ["AeroMexico", "Aeroméxico"] },
{ name: "Volaris", code: "Y4" },
{ name: "VivaAerobus", code: "VB", aliases: ["Viva Aerobus"] },

// After the airlines above, so search shows the best-known ones first.
...moreAirlines,
];

export function getAirlineByCode(code: string | null) {
  if (!code) return null;

  const normalizedCode = code.trim().toUpperCase();

  return (
    airlines.find(
      (airline) => airline.code.toUpperCase() === normalizedCode
    ) || null
  );
}

export function getAirlineByName(name: string | null) {
  if (!name) return null;

  const normalizedName = name.trim().toLowerCase();

  return (
    airlines.find((airline) => {
      const mainNameMatches =
        airline.name.toLowerCase() === normalizedName;

      const aliasMatches =
        airline.aliases?.some(
          (alias) => alias.toLowerCase() === normalizedName
        ) || false;

      return mainNameMatches || aliasMatches;
    }) || null
  );
}

export function getAirlineLogoPathFromName(name: string | null) {
  const airline = getAirlineByName(name);

  if (!airline) return null;

  return `/airlines/${airline.code}.png`;
}

/**
 * The two-character airline code at the start of a flight number.
 * Codes can hold a digit, such as "B6 123". Three-letter codes return null.
 */
export function getAirlineCodeFromFlightNumber(flightNumber: string | null) {
  const match = flightNumber
    ?.trim()
    .toUpperCase()
    .match(/^(?=.?[A-Z])([A-Z0-9]{2})(?![A-Z])/);

  return match ? match[1] : null;
}

export function getAirlineLogoPath(flightNumber: string | null) {
  const code = getAirlineCodeFromFlightNumber(flightNumber);

  return code ? `/airlines/${code}.png` : null;
}

export function getAirlineNameFromFlightNumber(flightNumber: string) {
  return getAirlineByCode(getAirlineCodeFromFlightNumber(flightNumber))?.name || null;
}
