"use client";

import { useEffect, useRef, useState } from "react";
import {
  Award,
  BadgeCheck,
  Building2,
  LogOut,
  Mail,
  MapPin,
  Plane,
  Rocket,
  Save,
  Shield,
  Star,
  Trophy,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { BadgeLibrary } from "@/components/badge-library";
import { BadgeCard } from "@/components/badges";
import { Passport } from "@/components/passport";
import { closestLocked, getAchievements, type Countries } from "@/lib/achievements";
import { createClient } from "@/lib/supabase/client";
import { countriesByAirport, loadAirports, loadFlights } from "@/lib/supabase/flights";
import type { Flight } from "@/lib/types/flight";
import imageCompression from 'browser-image-compression'

function getTravelerRank(totalFlights: number) {
  if (totalFlights >= 250) {
    return {
      name: "FlightLoggy Legend",
      next: "Maximum rank reached",
      icon: Trophy,
      color: "text-yellow-300",
      ring: "ring-yellow-400/30",
    };
  }

  if (totalFlights >= 100) {
    return {
      name: "Globe Trotter",
      next: `${250 - totalFlights} flights to FlightLoggy Legend`,
      icon: Rocket,
      color: "text-purple-300",
      ring: "ring-purple-400/30",
    };
  }

  if (totalFlights >= 50) {
    return {
      name: "Frequent Flyer",
      next: `${100 - totalFlights} flights to Globe Trotter`,
      icon: Star,
      color: "text-cyan-300",
      ring: "ring-cyan-400/30",
    };
  }

  if (totalFlights >= 25) {
    return {
      name: "Aviator",
      next: `${50 - totalFlights} flights to Frequent Flyer`,
      icon: Shield,
      color: "text-sky-300",
      ring: "ring-sky-400/30",
    };
  }

  if (totalFlights >= 10) {
    return {
      name: "Explorer",
      next: `${25 - totalFlights} flights to Aviator`,
      icon: BadgeCheck,
      color: "text-emerald-300",
      ring: "ring-emerald-400/30",
    };
  }

  return {
    name: "New Traveler",
    next: `${10 - totalFlights} flights to Explorer`,
    icon: Award,
    color: "text-slate-300",
    ring: "ring-slate-400/30",
  };
}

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
  const avatarInputRef = useRef<HTMLInputElement | null>(null);

  const [email, setEmail] = useState("");
  const [resetMessage, setResetMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [initials, setInitials] = useState("U");
  const [avatarUrl, setAvatarUrl] = useState("");

  const [displayName, setDisplayName] = useState("");
  const [profileMessage, setProfileMessage] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [showAchievementsModal, setShowAchievementsModal] = useState(false);

  const [showAccountModal, setShowAccountModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deletingAccount, setDeletingAccount] = useState(false);

  const [flights, setFlights] = useState<Flight[]>([]);
  const [countries, setCountries] = useState<Countries>({});
  const [loadError, setLoadError] = useState("");
  const [memberSince, setMemberSince] = useState("");
  useEffect(() => {
    async function loadUser() {
      const supabase = createClient();

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/auth");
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

      const initialsSource = currentDisplayName || user.email || "U";

      const generatedInitials = initialsSource
        .split(/[.\s_-]+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part: string) => part.charAt(0).toUpperCase())
        .join("");

      setInitials(generatedInitials || "U");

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

  async function handleSaveProfile() {
    setSavingProfile(true);
    setProfileMessage("");

    const supabase = createClient();

    const { error } = await supabase.auth.updateUser({
      data: {
        display_name: displayName.trim(),
      },
    });

    if (error) {
      setProfileMessage(error.message);
    } else {
      const source = displayName.trim() || email || "U";

      const updatedInitials = source
        .split(/[.\s_-]+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part: string) => part.charAt(0).toUpperCase())
        .join("");

      setInitials(updatedInitials || "U");
      setProfileMessage("Profile updated successfully.");
    }

    setSavingProfile(false);
  }

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const originalFile = e.target.files?.[0];

    if (!originalFile) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(originalFile.type)) {
      setProfileMessage("Please upload a JPG, PNG, or WebP image.");
      return;
    }

    const maxUploadSizeMB = 5;
    const maxUploadSizeBytes = maxUploadSizeMB * 1024 * 1024;

  if (originalFile.size > maxUploadSizeBytes) {
     setProfileMessage("Profile photo must be smaller than 5 MB.");
     return;
    }

    const compressedFile = await imageCompression(

      originalFile,
    
      {
    
        maxWidthOrHeight: 512,
    
        maxSizeMB: 0.3,
    
        useWebWorker: true,
    
      }
    
    );
  
    const supabase = createClient();
  
    const {
      data: { user },
    } = await supabase.auth.getUser();
  
    if (!user) return;

    const { data: existingFiles } = await supabase
  .storage
  .from("avatars")
  .list(user.id);


if (existingFiles?.length) {

  await supabase
    .storage
    .from("avatars")
    .remove(

      existingFiles.map(
        compressedFile => `${user.id}/${compressedFile.name}`
      )

    );

}
  
    const fileExt = compressedFile.name.split(".").pop();
    const filePath = `${user.id}/avatar-${Date.now()}.${fileExt}`;
  
    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(filePath, compressedFile, {
        upsert: true,
      });
  
    if (uploadError) {
      setProfileMessage(uploadError.message);
      return;
    }
  
    const { data } = supabase.storage.from("avatars").getPublicUrl(filePath);
  
    const publicUrl = `${data.publicUrl}?v=${Date.now()}`;
  
    await supabase.auth.updateUser({
      data: {
        avatar_url: publicUrl,
      },
    });
  
    setAvatarUrl(publicUrl);
    setProfileMessage("Profile photo updated.");
  }

  async function handleRemoveAvatar() {
    const supabase = createClient();
  
    const {
      data: { user },
    } = await supabase.auth.getUser();
  
    if (!user) return;
  
    const { data: existingFiles, error: listError } = await supabase.storage
      .from("avatars")
      .list(user.id);
  
    if (listError) {
      setProfileMessage(listError.message);
      return;
    }
  
    if (existingFiles?.length) {
      const { error: removeError } = await supabase.storage
        .from("avatars")
        .remove(existingFiles.map((file) => `${user.id}/${file.name}`));
  
      if (removeError) {
        setProfileMessage(removeError.message);
        return;
      }
    }
  
    const { error } = await supabase.auth.updateUser({
      data: {
        avatar_url: "",
      },
    });
  
    if (error) {
      setProfileMessage(error.message);
      return;
    }
  
    setAvatarUrl("");
    setProfileMessage("Profile photo removed.");
  }

  async function handlePasswordReset() {
    const supabase = createClient();

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth`,
    });

    setResetMessage(error ? error.message : "Password reset email sent.");
  }

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  async function deleteMyAccount() {
    if (deleteConfirmText !== "DELETE") return;
  
    setDeletingAccount(true);
  
    const supabase = createClient();
  
    const {
      data: { user },
    } = await supabase.auth.getUser();
  
    if (!user) {
      setDeletingAccount(false);
      return;
    }
  
    // Photo first: once the account is gone, nobody is allowed to remove it.
    const avatars = supabase.storage.from("avatars");
    const { data: photos, error: listError } = await avatars.list(user.id);
    const { error: photoError } = photos?.length
      ? await avatars.remove(photos.map((photo) => `${user.id}/${photo.name}`))
      : { error: listError };

    // Deletes the flights and the sign-in together. See supabase/delete-account.sql.
    const { error } = photoError
      ? { error: photoError }
      : await supabase.rpc("delete_own_account");

    if (error) {
      alert(error.message);
      setDeletingAccount(false);
      return;
    }

    // The account no longer exists, so only this browser's session is left to clear.
    await supabase.auth.signOut({ scope: "local" });
    window.location.href = "/?accountDeleted=true";
  }

  if (loading) {
    return (
      <main className="page-container text-white">
        <p>Loading profile...</p>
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
            Your aviation identity, milestones, achievements, and account settings.
          </p>
        </div>
    
        {loadError && (
          <p className="mb-6 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {loadError}
          </p>
        )}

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
          onEdit={() => {
            setDeleteConfirmText("");
            setResetMessage("");
            setShowAccountModal(true);
          }}
          onShowAll={() => setShowAchievementsModal(true)}
        />

        {profileMessage && (
          <p className="mb-6 rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-slate-300">
            {profileMessage}
          </p>
        )}
    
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
              <h2 className="mb-3 font-semibold text-white">Account Center</h2>
              <p className="mb-4 text-sm leading-relaxed text-slate-400">
              Manage your profile, security, and account preferences.
              </p>
    
              <button
                type="button"
                onClick={() => {
                  setDeleteConfirmText("");
                  setResetMessage("");
                  setShowAccountModal(true);
                }}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                Manage account
              </button>
            </section>
    
            {/* Session */}
            <section className="glass-card p-6">
              <h2 className="mb-3 font-semibold text-white">Session</h2>
              <button
                onClick={handleLogout}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-2.5 text-sm font-semibold text-red-300 transition hover:bg-red-500/20"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </section>
          </aside>
        </div>
    
        {/* Account Modal */}
        {showAccountModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 px-4 backdrop-blur-sm">
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/10 bg-slate-950 p-6 shadow-2xl shadow-sky-950/40">
              <h2 className="text-xl font-bold text-white">Manage account</h2>
    
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Update your FlightLoggy identity, profile security, and sensitive
                account settings.
              </p>
    
              <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-5">
                <h3 className="font-semibold text-white">Profile settings</h3>
    
                <div className="mt-4 space-y-4">
                  <div>
                    <label className="mb-2 block text-sm text-sky-200">
                      Profile photo
                    </label>
    
                    <div className="flex flex-wrap gap-2">
                      <input
                        ref={avatarInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleAvatarUpload}
                        className="hidden"
                      />
    
                      <button
                        type="button"
                        onClick={() => avatarInputRef.current?.click()}
                        className="rounded-xl border border-sky-400/30 bg-sky-500/10 px-4 py-2 text-sm font-medium text-sky-300 transition hover:bg-sky-500/20"
                      >
                        Upload photo
                      </button>
    
                      {avatarUrl && (
                        <button
                          type="button"
                          onClick={handleRemoveAvatar}
                          className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
                        >
                          Remove photo
                        </button>
                      )}
                    </div>
                  </div>
    
                  <div>
                    <label className="mb-2 block text-sm text-sky-200">
                      Email
                    </label>
                    <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-slate-300">
                      <Mail className="h-4 w-4 text-sky-300" />
                      {email}
                    </div>
                  </div>
    
                  <div>
                    <label className="mb-2 block text-sm text-sky-200">
                      Display name
                    </label>
    
                    <div className="flex flex-col gap-3 sm:flex-row">
                      <input
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="Enter your display name"
                        className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-slate-300 placeholder:text-slate-500 focus:border-sky-400/50 focus:outline-none focus:ring-1 focus:ring-sky-400/30"
                      />
    
                      <button
                        onClick={handleSaveProfile}
                        disabled={savingProfile}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 disabled:opacity-60"
                      >
                        <Save className="h-4 w-4" />
                        {savingProfile ? "Saving..." : "Save"}
                      </button>
                    </div>
                  </div>
    
                  {profileMessage && (
                    <p className="rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-slate-300">
                      {profileMessage}
                    </p>
                  )}
                </div>
              </div>
    
              <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-5">
                <h3 className="font-semibold text-white">Security</h3>
    
                <p className="mt-2 text-sm text-slate-400">
                  Send a password reset link to your email address.
                </p>
    
                <button
                  type="button"
                  onClick={handlePasswordReset}
                  className="mt-4 w-full rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
                >
                  Send reset email
                </button>
    
                {resetMessage && (
                  <p className="mt-3 rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-slate-300">
                    {resetMessage}
                  </p>
                )}
              </div>
    
              <div className="mt-6 rounded-2xl border border-red-400/20 bg-red-500/[0.06] p-5">
                <h3 className="font-semibold text-red-300">
                  Delete account
                </h3>
    
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  This permanently deletes your account and everything saved in
                  it. To keep a copy, export your flights to CSV first.
                </p>
    
                <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-400">
                  <li>Deletes all saved flights and notes</li>
                  <li>Deletes your email, sign-in and profile photo</li>
                  <li>This action cannot be undone</li>
                </ul>
    
                <label className="mt-5 block text-sm font-medium text-slate-300">
                  Type DELETE to confirm
                </label>
    
                <input
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white outline-none focus:border-red-400/50"
                  placeholder="DELETE"
                />
    
                <button
                  type="button"
                  onClick={deleteMyAccount}
                  disabled={deleteConfirmText !== "DELETE" || deletingAccount}
                  className="mt-4 w-full rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-2.5 text-sm font-semibold text-red-300 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {deletingAccount ? "Deleting..." : "Delete account"}
                </button>
              </div>
    
              <button
                type="button"
                onClick={() => {
                  setShowAccountModal(false);
                  setDeleteConfirmText("");
                }}
                className="mt-4 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                Close
              </button>
            </div>
          </div>
        )}
        {showAchievementsModal && (
          <BadgeLibrary achievements={achievements} onClose={() => setShowAchievementsModal(false)} />
        )}
      </main>
    );
}
