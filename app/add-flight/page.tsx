import Link from "next/link";
import { FlightForm } from "@/components/flight-form";

export default function AddFlightPage() {
  return (
    <main className="page-container">
      <div className="mb-8">
        <h1 className="mb-2 text-3xl font-bold text-white">Add Flight</h1>
        <p className="text-slate-400">
          Record the details of your latest trip.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="glass-card lg:col-span-2">
          <div className="border-b border-white/10 px-6 py-4">
            <h2 className="font-semibold text-white">Flight Details</h2>
            <p className="text-sm text-slate-400">
              Fill in the form below to log a new flight.
            </p>
          </div>

          <FlightForm />
        </div>

        <div className="space-y-6">
          <div className="glass-card p-6">
            <h3 className="mb-3 font-semibold text-white">Tips</h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex gap-2">
                <span className="text-sky-400">•</span>
                Use 3-letter IATA codes for airports (e.g. JFK, LAX).
              </li>
              <li className="flex gap-2">
                <span className="text-sky-400">•</span>
                Times are stored in 24-hour format.
              </li>
              <li className="flex gap-2">
                <span className="text-sky-400">•</span>
                Aircraft type, notes, seat, class and tail number are optional.
              </li>
            </ul>
          </div>

          <div className="glass-card p-6 text-sm">
            <h3 className="mb-3 font-semibold text-white">Have many flights?</h3>
            <p className="mb-3 text-slate-400">Add them all at once from a CSV file.</p>
            <Link href="/import" className="font-semibold text-sky-300 hover:text-sky-200">
              Import flights
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
