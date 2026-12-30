"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BadgeIcon } from "@/components/badges";
import { MapWrapper } from "@/components/map-wrapper";
import { PeriodChart } from "@/components/period-chart";
import { MoreButton, PlaceList } from "@/components/place-page";
import { getTravelerRank } from "@/components/traveler-rank";
import { badgesById } from "@/lib/achievements";
import { formatDuration } from "@/lib/flight-format";
import { canonicalAirline } from "@/lib/places";
import { airportCounts, mergeCounts, yearPeriods, type PublicProfile } from "@/lib/public-profile";
import { createClient } from "@/lib/supabase/client";
import { loadAirports, type Airport } from "@/lib/supabase/flights";

/** A profile as visitors see it. */
export function PublicProfileView({ username }: { username: string }) {
  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [airports, setAirports] = useState<Airport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let current = true;

    async function load() {
      try {
        const supabase = createClient();
        const { data, error: problem } = await supabase.rpc("public_profile", { profile_username: username });

        if (problem) throw new Error(problem.message);

        const found = data as PublicProfile | null;
        const places = await loadAirports(
          supabase,
          (found?.routes ?? []).map((route) => ({ departure_airport: route.from, arrival_airport: route.to }))
        );

        if (!current) return;
        setProfile(found);
        setAirports(places);
      } catch {
        if (current) setError("This profile could not be loaded. Reload the page to try again.");
      }
      if (current) setLoading(false);
    }

    load();

    return () => {
      current = false;
    };
  }, [username]);

  if (loading || error || !profile) {
    return (
      <main className="page-container text-white">
        {loading ? (
          <p>Loading profile...</p>
        ) : error ? (
          <p className="rounded-xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-300">{error}</p>
        ) : (
          <div className="glass-card p-8">
            <h1 className="text-2xl font-bold">Profile not found</h1>
            <p className="mt-2 text-slate-400">Check the address, or ask the person who shared it with you.</p>
          </div>
        )}
      </main>
    );
  }

  const name = profile.display_name ?? profile.username;
  const rank = getTravelerRank(profile.flights);
  const RankIcon = rank.icon;
  const airportByCode = new Map(airports.map((airport) => [airport.iata_code, airport]));
  const photo =
    profile.photo && createClient().storage.from("avatars").getPublicUrl(profile.photo).data.publicUrl;
  const years = yearPeriods(profile.years ?? []);
  const totals = [
    { label: "Flights", value: profile.flights.toLocaleString("en-US") },
    { label: "Miles", value: profile.miles.toLocaleString("en-US") },
    { label: "Time in the air", value: formatDuration(profile.minutes) },
    { label: "Countries", value: profile.countries.toLocaleString("en-US") },
  ];

  return (
    <main className="page-container text-white">
      {!profile.is_public && (
        <p className="mb-6 rounded-xl border border-sky-400/30 bg-sky-500/10 px-4 py-3 text-sm text-sky-100">
          This is a preview. Only you can see this page until you make your profile public.{" "}
          <Link href="/profile#public-profile" className="font-semibold text-sky-300 hover:text-sky-200">
            Back to settings
          </Link>
        </p>
      )}

      <header className="glass-card p-6 sm:p-8">
        <div className="flex items-center gap-5">
          {photo && <img src={photo} alt="" className="h-20 w-20 shrink-0 rounded-full object-cover" />}
          <div className="min-w-0">
            <h1 className="break-words text-3xl font-bold leading-tight">{name}</h1>
            <p className={`mt-2 inline-flex items-center gap-2 font-medium ${rank.color}`}>
              <RankIcon className="h-4 w-4" aria-hidden />
              {rank.name}
            </p>
          </div>
        </div>
        <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-white/10 pt-6 sm:grid-cols-4">
          {totals.map((item) => (
            <div key={item.label}>
              <dt className="text-sm text-slate-400">{item.label}</dt>
              <dd className="mt-1 text-2xl font-bold">{item.value}</dd>
            </div>
          ))}
        </dl>
      </header>

      <div className="mt-6 space-y-6">
        {profile.routes && profile.routes.length > 0 && (
          <section className="glass-card p-4" aria-label="Route map">
            <MapWrapper
              compact
              routes={profile.routes.flatMap((route) => {
                const from = airportByCode.get(route.from);
                const to = airportByCode.get(route.to);
                return from && to ? [{ id: `${route.from}-${route.to}`, from, to }] : [];
              })}
            />
          </section>
        )}

        {profile.badges && profile.badges.length > 0 && <Badges ids={profile.badges} />}

        {years.length > 0 && <PeriodChart periods={years} per="year" />}

        <div className="grid items-start gap-6 lg:grid-cols-2">
          {profile.airlines && (
            <PlaceList
              title="Airlines"
              empty="No airlines yet."
              rows={mergeCounts(profile.airlines, canonicalAirline).map(toRow)}
            />
          )}
          {profile.aircraft && (
            <PlaceList title="Aircraft" empty="No aircraft types yet." rows={profile.aircraft.map(toRow)} />
          )}
          {profile.routes && (
            <>
              <PlaceList
                title="Airports"
                empty="No airports yet."
                rows={airportCounts(profile.routes).map((item) => ({
                  ...toRow(item),
                  detail: airportByCode.get(item.name)?.airport_name,
                }))}
              />
              <PlaceList
                title="Routes"
                empty="No routes yet."
                rows={profile.routes.map(({ from, to, count }) => toRow({ name: `${from} – ${to}`, count }))}
              />
            </>
          )}
        </div>
      </div>

      <p className="mt-10 text-center text-sm text-slate-400">
        Made with{" "}
        <Link href="/" className="font-semibold text-sky-300 hover:text-sky-200">
          FlightLoggy
        </Link>
        , a personal flight logbook.
      </p>
    </main>
  );
}

const FIRST_BADGES = 6;

function Badges({ ids }: { ids: string[] }) {
  const [all, setAll] = useState(false);
  const badges = badgesById(ids);

  return (
    <section className="glass-card p-6">
      <h2 className="font-semibold text-white">Badges</h2>
      <ul className="mt-4 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
        {(all ? badges : badges.slice(0, FIRST_BADGES)).map((badge) => (
          <li key={badge.id} className="flex gap-3">
            <BadgeIcon badge={badge} />
            <div className="min-w-0">
              <h3 className="font-medium leading-5 text-white">{badge.title}</h3>
              <p className="mt-1 text-sm text-slate-400">{badge.description}</p>
            </div>
          </li>
        ))}
      </ul>
      {badges.length > FIRST_BADGES && <MoreButton all={all} count={badges.length} onClick={() => setAll(!all)} />}
    </section>
  );
}

const toRow = ({ name, count }: { name: string; count: number }) => ({ key: name, label: name, count });
