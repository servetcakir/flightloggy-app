"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Building2,
  LogOut,
  MapPin,
  Plane,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { quietButton } from "@/components/account-section";
import { BadgeLibrary } from "@/components/badge-library";
import { BadgeCard } from "@/components/badges";
import { Passport } from "@/components/passport";
import { getTravelerRank } from "@/components/traveler-rank";
import { closestLocked, getAchievements, type Countries } from "@/lib/achievements";
import { initialsOf } from "@/lib/initials";
import { createClient } from "@/lib/supabase/client";
import { currentUser } from "@/lib/supabase/current-user";
import { countriesByAirport, loadAirports, loadFlights } from "@/lib/supabase/flights";
import type { Flight } from "@/lib/types/flight";

function getRankBounds(totalFlights: number) {
  if (totalFlights >= 250) {
    return { previous: 250, next: 250 };
  }

  if (totalFlights >= 100) {
    return { previous: 100, next: 250 };
  }

  if (totalFlights >= 50) {
    return { previous: 50, next: 100 };
  }

  if (totalFlights >= 25) {
    return { previous: 25, next: 50 };
  }

  if (totalFlights >= 10) {
    return { previous: 10, next: 25 };
  }

  return { previous: 0, next: 10 };
}

function getTopValue(items: (string | null)[]) {
  const counts: Record<string, number> = {};

  items.forEach((item) => {
    if (!item) return;
    counts[item] = (counts[item] || 0) + 1;
  });

  const topItem = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];

  if (!topItem) {
    return {
      name: "No data yet",
      count: 0,
    };
  }

  return {
    name: topItem[0],
    count: topItem[1],
  };
}

export default function ProfilePage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [initials, setInitials] = useState("U");
  const [avatarUrl, setAvatarUrl] = useState("");

  const [displayName, setDisplayName] = useState("");
  const [showAchievementsModal, setShowAchievementsModal] = useState(false);

  const [flights, setFlights] = useState<Flight[]>([]);
  const [countries, setCountries] = useState<Countries>({});
  const [loadError, setLoadError] = useState("");
  const [unreachable, setUnreachable] = useState("");
  const [memberSince, setMemberSince] = useState("");
  useEffect(() => {
    async function loadUser() {
      const supabase = createClient();

      let user;

      try {
        user = await currentUser(supabase);
      } catch (problem) {
        setUnreachable(problem instanceof Error ? problem.message : "Your profile could not be loaded.");
        setLoading(false);
        return;
      }

      if (!user) {
        router.replace("/auth");
        return;
      }

      setEmail(user.email || "");

      setAvatarUrl(user.user_metadata?.avatar_url || "");

      const currentDisplayName =
        user.user_metadata?.display_name ||
        user.email?.split("@")[0] ||
        "";

      setMemberSince(
        new Date(user.created_at).toLocaleDateString("en-US", {
          month: "long",
          year: "numeric",
        })
      );

      setDisplayName(currentDisplayName);

      setInitials(initialsOf(currentDisplayName));

      try {
        const loaded = await loadFlights(supabase, user.id);

        setCountries(countriesByAirport(await loadAirports(supabase, loaded)));
        setFlights(loaded);
      } catch {
        setLoadError("Your flights could not be loaded, so totals and badges are missing. Reload the page to try again.");
      }

      setLoading(false);
    }

    loadUser();
  }, [router]);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  if (loading) {
    return (
      <main className="page-container text-white">
        <p>Loading profile...</p>
      </main>
    );
  }

  // An empty passport here would look as if the flights were gone.
  if (unreachable) {
    return (
      <main className="page-container text-white">
        <p className="text-red-400">Error: {unreachable}</p>
      </main>
    );
  }

  const achievements = getAchievements(flights, countries);
  const totalFlights = flights.length;
  const distinct = (values: (string | null | undefined)[]) => new Set(values.filter(Boolean)).size;
  const passportTotals = [
    { label: "Flights", value: totalFlights },
    { label: "Miles", value: flights.reduce((sum, flight) => sum + Number(flight.distance_miles || 0), 0) },
    { label: "Airlines", value: distinct(flights.map((flight) => flight.airline_name)) },
    { label: "Countries", value: distinct(Object.values(countries)) },
  ];
  const favoriteAirline = getTopValue(flights.map((flight) => flight.airline_name));
  const favoriteAircraft = getTopValue(flights.map((flight) => flight.aircraft_type));
  const topAirport = getTopValue(
    flights.flatMap((flight) => [flight.departure_airport, flight.arrival_airport])
  );
  const nextBadges = closestLocked(achievements).slice(0, 6);

  const travelerRank = getTravelerRank(totalFlights);
  const RankIcon = travelerRank.icon;

  const rankBounds = getRankBounds(totalFlights);
const rankProgress =
  rankBounds.next === 0
    ? 100
    : (totalFlights / rankBounds.next) * 100;

    return (
      <main className="page-container">
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-bold text-white">Profile</h1>
          <p className="text-slate-400">
            Your passport, rank and badges.
          </p>
        </div>
    
        {loadError && (
          <p className="mb-6 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {loadError}
          </p>
        )}

        <div className="mb-6">
          <Passport
            name={displayName || "New Traveler"}
            email={email}
            photo={
              avatarUrl ? (
                <img src={avatarUrl} alt="Profile" className="h-full w-full object-cover" />
              ) : (
                <span className="text-4xl font-bold text-sky-300">{initials}</span>
              )
            }
            rank={
              <span className={`inline-flex items-center gap-2 ${travelerRank.color}`}>
                <RankIcon className="h-4 w-4" />
                {travelerRank.name}
              </span>
            }
            memberSince={memberSince}
            totals={passportTotals}
            achievements={achievements}
            onEdit={() => router.push("/account")}
            onShowAll={() => setShowAchievementsModal(true)}
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            {/* Aviation Identity */}
            <section className="glass-card p-6">
              <h2 className="mb-4 text-lg font-semibold text-white">
                Aviation Identity
              </h2>
    
              <div className="grid gap-4 sm:grid-cols-3">
                {[
                  {
                    label: "Favorite Airline",
                    value: favoriteAirline.name,
                    sub:
                      favoriteAirline.count > 0
                        ? `${favoriteAirline.count} flights`
                        : "Start logging flights",
                    icon: Building2,
                  },
                  {
                    label: "Favorite Aircraft",
                    value: favoriteAircraft.name,
                    sub:
                      favoriteAircraft.count > 0
                        ? `${favoriteAircraft.count} flights`
                        : "Aircraft stats coming soon",
                    icon: Plane,
                  },
                  {
                    label: "Top Airport",
                    value: topAirport.name,
                    sub:
                      topAirport.count > 0
                        ? `${topAirport.count} visits`
                        : "Airport stats coming soon",
                    icon: MapPin,
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-2xl border border-white/10 bg-white/5 p-5"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <p className="text-sm text-slate-400">{item.label}</p>
                      <item.icon className="h-4 w-4 text-sky-300" />
                    </div>
    
                    <p className="line-clamp-2 font-semibold text-white">
                      {item.value}
                    </p>
    
                    <p className="mt-1 text-sm text-slate-500">{item.sub}</p>
                  </div>
                ))}
              </div>
            </section>
    
            {/* Next badges */}
            <section className="glass-card p-6">
              <div className="mb-5 flex items-baseline justify-between gap-4">
                <h2 className="text-lg font-semibold text-white">Next badges</h2>
                <button
                  type="button"
                  onClick={() => setShowAchievementsModal(true)}
                  className="text-sm font-semibold text-sky-300 hover:text-sky-200"
                >
                  See all badges
                </button>
              </div>

              {nextBadges.length > 0 ? (
                <ul className="grid gap-3 sm:grid-cols-2">
                  {nextBadges.map((badge) => (
                    <BadgeCard key={badge.id} badge={badge} />
                  ))}
                </ul>
              ) : (
                <p className="text-slate-300">You have earned every badge.</p>
              )}
            </section>
          </div>
    
          <aside className="space-y-6">
            {/* Traveler Rank */}
            <section className="glass-card p-6">
              <h2 className="mb-4 font-semibold text-white">Traveler Rank</h2>
    
              <div
                className={`mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/5 ring-1 ${travelerRank.ring}`}
              >
                <RankIcon className={`h-8 w-8 ${travelerRank.color}`} />
              </div>
    
              <p className="text-xl font-bold text-white">{travelerRank.name}</p>
              <p className="mt-1 text-sm text-slate-400">{travelerRank.next}</p>
    
              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="text-slate-400">Rank progress</span>
                  <span className="text-slate-300">
                    {totalFlights}/{rankBounds.next}
                  </span>
                </div>
    
                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-sky-400 to-cyan-300"
                    style={{
                      width: `${Math.min(rankProgress, 100)}%`,
                    }}
                  />
                </div>
              </div>
    
              <p className="mt-4 text-xs leading-relaxed text-slate-500">
              Every flight brings you one step closer to your next rank.
              </p>
            </section>
    
            {/* Account */}
            <section className="glass-card p-6">
              <h2 className="font-semibold text-white">Account Center</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Your name and photo, public profile, password and account.
              </p>
              <Link href="/account" className={`${quietButton} mt-4 w-full`}>
                Open Account Center
              </Link>
              <button type="button" onClick={handleLogout} className={`${quietButton} mt-3 w-full`}>
                <LogOut className="h-4 w-4" />
                Log out
              </button>
            </section>
          </aside>
        </div>
    
        {showAchievementsModal && (
          <BadgeLibrary achievements={achievements} onClose={() => setShowAchievementsModal(false)} />
        )}
      </main>
    );
}
