require("dotenv").config({ path: ".env.local" });

const { createClient } = require("@supabase/supabase-js");
const { find } = require("geo-tz");

// Writing to airports needs the project's secret key. Keep it in .env.local.
const secretKey = process.env.SUPABASE_SECRET_KEY;
if (!secretKey) throw new Error("Set SUPABASE_SECRET_KEY in .env.local");

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, secretKey);

const BATCH_SIZE = 500;

async function main() {
  let totalUpdated = 0;

  while (true) {
    const { data: airports, error } = await supabase
      .from("airports")
      .select("iata_code, latitude, longitude, timezone")
      .or("timezone.is.null,timezone.eq.")
      .not("latitude", "is", null)
      .not("longitude", "is", null)
      .limit(BATCH_SIZE);

    if (error) {
      console.error("Fetch error:", error.message);
      return;
    }

    if (!airports || airports.length === 0) {
      break;
    }

    console.log(`Processing ${airports.length} remaining airports...`);

    for (const airport of airports) {
      const timezones = find(
        Number(airport.latitude),
        Number(airport.longitude)
      );

      const timezone = timezones[0];

      if (!timezone) {
        console.log(`No timezone found for ${airport.iata_code}`);
        continue;
      }

      const { error: updateError } = await supabase
        .from("airports")
        .update({ timezone })
        .eq("iata_code", airport.iata_code);

      if (updateError) {
        console.error(`Failed ${airport.iata_code}:`, updateError.message);
      } else {
        totalUpdated++;
        console.log(`${airport.iata_code} → ${timezone}`);
      }
    }
  }

  console.log(`Done. Updated ${totalUpdated} airports.`);
}

main();
