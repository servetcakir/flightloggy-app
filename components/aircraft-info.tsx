import { aircraftDrawing } from "@/lib/aircraft-drawing";
import type { AircraftSpec } from "@/lib/data/aircraft-specs";

/** Facts about an aircraft type, with its side view when there is one. */
export function AircraftInfo({ spec, note }: { spec: AircraftSpec; note?: string }) {
  const drawing = aircraftDrawing(spec.name);
  const rows = [
    ["Capacity", spec.capacity],
    ["Range", spec.range],
    ["Cruise speed", spec.cruiseSpeed],
    ["Ceiling", spec.ceiling],
    ["First flight", spec.firstFlight],
  ];

  return (
    <section className="glass-card p-6 sm:px-8">
      <div className={drawing ? "grid items-center gap-x-10 gap-y-6 md:grid-cols-2" : ""}>
        {drawing && (
          // No alt text, as the heading beside it names the type.
          <img {...drawing} alt="" className="h-auto w-full md:order-last" />
        )}
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
            <h2 className="text-lg font-semibold text-white">About the {spec.name}</h2>
            {note && <p className="text-sm text-slate-400">{note}</p>}
          </div>
          <p className="mt-2 max-w-prose leading-relaxed text-slate-300">{spec.funFact}</p>
        </div>
      </div>
      <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-slate-400">{label}</dt>
            <dd className="mt-0.5 font-medium text-white">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
