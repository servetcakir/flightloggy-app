import Link from "next/link";
import { AircraftPicker, DashboardRedirect, SamplePassport, SampleYears } from "@/components/home";
import { MapWrapper } from "@/components/map-wrapper";
import { getAchievements } from "@/lib/achievements";
import { aircraftDrawing } from "@/lib/aircraft-drawing";
import { aircraftSpecs } from "@/lib/data/aircraft-specs";
import { sampleCountries, sampleFlights, sampleRoutes } from "@/lib/data/sample-flights";
import { byMonth, byYear } from "@/lib/periods";

// Real lengths in meters, so the drawings keep their sizes next to each other.
const lengths: Record<string, number> = {
  "Airbus A380-800": 72.7,
  "Boeing 787-9": 62.8,
  "Boeing 747-8": 76.3,
  "Airbus A350-1000": 73.8,
  "Airbus A321neo": 44.5,
  "Boeing 737 MAX 8": 39.5,
};
const longest = Math.max(...Object.values(lengths));

const aircraft = Object.entries(lengths).flatMap(([name, length]) => {
  const drawing = aircraftDrawing(name);
  return drawing ? [{ spec: aircraftSpecs[name], drawing, width: (length / longest) * 100 }] : [];
});

const distinct = (values: string[]) => new Set(values).size;
const totals = [
  { label: "Flights", value: sampleFlights.length },
  { label: "Miles", value: sampleFlights.reduce((sum, flight) => sum + flight.distance_miles, 0) },
  { label: "Airlines", value: distinct(sampleFlights.map((flight) => flight.airline_name)) },
  { label: "Countries", value: distinct(Object.values(sampleCountries)) },
];
const achievements = getAchievements(sampleFlights, sampleCountries);
const years = byYear(sampleFlights);
const months = Object.fromEntries(years.map(({ key }) => [key, byMonth(sampleFlights, key)]));

const answers = [
  {
    title: "Bring the flights you already have",
    text: "Load a CSV file with hundreds of flights at once. You see what will be added before anything is saved, and you can export everything again at any time.",
  },
  {
    title: "Private until you decide",
    text: "Other people cannot see your flights. If you want to share, turn on a public profile and pick what it shows. Flight numbers, exact dates and notes always stay out of it.",
  },
  {
    title: "Local times, real durations",
    text: "Enter the times on your ticket. FlightLoggy knows the time zone of each airport and works out how long the flight took and how far you went.",
  },
  {
    title: "Everything about one flight",
    text: "Keep the seat, the cabin, the tail number and a note. Fly on the same aircraft twice and you get a badge for it.",
  },
];

const cta =
  "inline-block shrink-0 rounded-xl bg-sky-500 px-7 py-3.5 font-semibold text-slate-950 transition hover:bg-sky-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300";
const heading = "text-balance text-3xl font-bold tracking-tight text-white sm:text-4xl";
const intro = "mt-3 max-w-2xl text-lg leading-relaxed text-slate-300";

export default function Home() {
  return (
    <>
      <DashboardRedirect />
      <main className="page-container space-y-24 pb-24 sm:space-y-32 sm:pt-16">
        <section>
          <h1 className="max-w-4xl text-balance text-4xl font-bold leading-[1.05] tracking-tight text-white sm:text-6xl lg:text-7xl">
            Your flights deserve{" "}
            <span className="bg-gradient-to-r from-sky-300 via-cyan-300 to-blue-300 bg-clip-text text-transparent">
              more than a spreadsheet
            </span>
          </h1>
          <div className="mt-6 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <p className="max-w-xl text-lg leading-relaxed text-slate-300">
              FlightLoggy is a logbook for people who look up at every aircraft. Add the flights you took and see them as
              a map, a passport and years of numbers.
            </p>
            <Link href="/auth?mode=signup" className={cta}>
              Start your logbook
            </Link>
          </div>

          {/* The map loads after the page, so its place is kept. */}
          <div className="mt-10 aspect-[7/3] min-h-[320px] w-full overflow-hidden rounded-2xl bg-[#0b1424] ring-1 ring-white/10">
            <MapWrapper compact routes={sampleRoutes} />
          </div>
          <p className="mt-3 text-sm text-slate-400">
            {totals[0].value} sample flights. Pick an airport to see its name.
          </p>
        </section>

        <section>
          <h2 className={heading}>Know what you flew on</h2>
          <p className={intro}>
            Add the aircraft type and your flight shows its facts, for many types with a drawing. These six are at the
            same scale.
          </p>
          <div className="mt-10">
            <AircraftPicker aircraft={aircraft} />
          </div>
        </section>

        <section>
          <h2 className={heading}>A passport that fills up as you fly</h2>
          <p className={intro}>
            There are {achievements.length} badges to earn, from a first short hop to the distance to the Moon. Your
            latest ones become stamps.
          </p>
          <div className="mt-10">
            <SamplePassport totals={totals} achievements={achievements} />
          </div>
        </section>

        <section className="grid items-center gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div>
            <h2 className={heading}>See which year you never sat still</h2>
            <p className={intro}>
              Compare flights and miles by year, open one to see its months, and find the airlines, airports and aircraft
              you keep coming back to.
            </p>
          </div>
          <SampleYears years={years} months={months} />
        </section>

        <section>
          <h2 className={heading}>Made for the long run</h2>
          <dl className="mt-10 grid gap-x-14 gap-y-10 sm:grid-cols-2">
            {answers.map((item) => (
              <div key={item.title}>
                <dt className="text-lg font-semibold text-white">{item.title}</dt>
                <dd className="mt-2 max-w-prose leading-relaxed text-slate-400">{item.text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="flex flex-col items-start justify-between gap-6 border-t border-white/10 pt-14 md:flex-row md:items-center">
          <h2 className={heading}>Where did your first flight take you?</h2>
          <Link href="/auth?mode=signup" className={cta}>
            Start your logbook
          </Link>
        </section>
      </main>

      <footer className="border-t border-white/10">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-4 px-4 py-8 text-sm text-slate-400 sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} FlightLoggy</p>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
            <Link href="/privacy" className="hover:text-sky-300">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-sky-300">
              Terms of Service
            </Link>
            <Link href="/contact" className="hover:text-sky-300">
              Contact Us
            </Link>
          </nav>
        </div>
      </footer>
    </>
  );
}
