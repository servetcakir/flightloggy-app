const fs = require("fs");

const inputFile = "airports.csv";
const outputFile = "cleaned-airports.csv";

const input = fs.readFileSync(inputFile, "utf8");
const lines = input.split(/\r?\n/);

function parseCSVLine(line) {
  const result = [];
  let current = "";
  let insideQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const nextChar = line[i + 1];

    if (char === '"' && nextChar === '"') {
      current += '"';
      i++;
    } else if (char === '"') {
      insideQuotes = !insideQuotes;
    } else if (char === "," && !insideQuotes) {
      result.push(current);
      current = "";
    } else {
      current += char;
    }
  }

  result.push(current);
  return result;
}

function cleanText(value) {
  return `"${String(value || "").replaceAll('"', '""')}"`;
}

const headers = parseCSVLine(lines[0]);
const cleaned = [
  "iata_code,airport_name,city,country,latitude,longitude,timezone,airport_type",
];

for (const line of lines.slice(1)) {
  if (!line.trim()) continue;

  const values = parseCSVLine(line);
  const airport = {};

  headers.forEach((header, index) => {
    airport[header] = values[index] || "";
  });

  if (!airport.iata_code) continue;
  if (!airport.latitude_deg || !airport.longitude_deg) continue;
  if (!["large_airport", "medium_airport"].includes(airport.type)) continue;

  cleaned.push(
    [
      airport.iata_code.trim().toUpperCase(),
      cleanText(airport.name),
      cleanText(airport.municipality),
      airport.iso_country,
      airport.latitude_deg,
      airport.longitude_deg,
      airport.timezone || airport.tz_database_timezone || "",
      airport.type,
    ].join(",")
  );
}

fs.writeFileSync(outputFile, cleaned.join("\n"));

console.log(`Created ${outputFile} with ${cleaned.length - 1} airports.`);
