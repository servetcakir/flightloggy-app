import type { AircraftSpec } from "@/lib/data/aircraft-specs";

/** Facts about an aircraft type. */
export function AircraftInfo({ spec, note }: { spec: AircraftSpec; note?: string }) {
  const rows = [
    ["Capacity", spec.capacity],
    ["Range", spec.range],
    ["Cruise speed", spec.cruiseSpeed],
    ["Ceiling", spec.ceiling],
    ["First flight", spec.firstFlight],
  ];

  return (
    <section className="glass-card p-6 sm:px-8">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 className="text-lg font-semibold text-white">About the {spec.name}</h2>
        {note && <p className="text-sm text-slate-400">{note}</p>}
      </div>
      <p className="mt-2 max-w-prose leading-relaxed text-slate-300">{spec.funFact}</p>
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
