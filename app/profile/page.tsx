"use client";

import { useEffect, useRef, useState } from "react";
import {
  Award,
  BadgeCheck,
  Building2,
  CalendarDays,
  Globe2,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Plane,
  Rocket,
  Route,
  Save,
  Shield,
  Star,
  Trophy,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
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

function getAchievementRarityStyle(rarity: string) {
  if (rarity === "legendary") {
    return "border-yellow-400/40 bg-yellow-500/10 text-yellow-300 ring-yellow-400/30";
  }

  if (rarity === "epic") {
    return "border-purple-400/40 bg-purple-500/10 text-purple-300 ring-purple-400/30";
  }

  if (rarity === "rare") {
    return "border-cyan-400/40 bg-cyan-500/10 text-cyan-300 ring-cyan-400/30";
  }

  return "border-sky-400/30 bg-sky-500/10 text-sky-300 ring-sky-400/30";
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

  const [totalFlights, setTotalFlights] = useState(0);
  const [totalMiles, setTotalMiles] = useState(0);
  const [airlinesFlown, setAirlinesFlown] = useState(0);
  const [countriesVisited, setCountriesVisited] = useState(0);
  const [memberSince, setMemberSince] = useState("");
  const [favoriteAirline, setFavoriteAirline] = useState({
    name: "No data yet",
    count: 0,
  });
  
  const [favoriteAircraft, setFavoriteAircraft] = useState({
    name: "No data yet",
    count: 0,
  });
  
  const [topAirport, setTopAirport] = useState({
    name: "No data yet",
    count: 0,
  });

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

      const { data: flights } = await supabase
        .from("flights")
        .select(
          "airline_name, aircraft_type, distance_miles, departure_airport, arrival_airport"
        )
        .eq("user_id", user.id);

      setTotalFlights(flights?.length || 0);

      setTotalMiles(
        Math.round(
          (flights || []).reduce(
            (sum, flight) => sum + Number(flight.distance_miles || 0),
            0
          )
        )
      );

      setAirlinesFlown(
        new Set(
          (flights || [])
            .map((flight) => flight.airline_name)
            .filter(Boolean)
        ).size
      );

      setFavoriteAirline(
        getTopValue((flights || []).map((flight) => flight.airline_name))
      );
      
      setFavoriteAircraft(
        getTopValue((flights || []).map((flight) => flight.aircraft_type))
      );
      
      setTopAirport(
        getTopValue(
          (flights || []).flatMap((flight) => [
            flight.departure_airport,
            flight.arrival_airport,
          ])
        )
      );

      const airportCodes = Array.from(
        new Set(
          (flights || [])
            .flatMap((flight) => [
              flight.departure_airport,
              flight.arrival_airport,
            ])
            .filter(Boolean)
        )
      ) as string[];

      if (airportCodes.length > 0) {
        const { data: airports } = await supabase
          .from("airports")
          .select("country")
          .in("iata_code", airportCodes);

        setCountriesVisited(
          new Set(
            (airports || [])
              .map((airport) => airport.country)
              .filter(Boolean)
          ).size
        );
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

  const travelerRank = getTravelerRank(totalFlights);
  const RankIcon = travelerRank.icon;

  const rankBounds = getRankBounds(totalFlights);
const rankProgress =
  rankBounds.next === 0
    ? 100
    : (totalFlights / rankBounds.next) * 100;

    const achievements = [
      {
        title: "First Flight",
        description: "Log your first flight.",
        icon: Plane,
        progress: totalFlights,
        target: 1,
        unlocked: totalFlights >= 1,
        rarity: "common",
      },
      {
        title: "Explorer",
        description: "Log 10 flights.",
        icon: BadgeCheck,
        progress: totalFlights,
        target: 10,
        unlocked: totalFlights >= 10,
        rarity: "common",
      },
      {
        title: "Aviator",
        description: "Log 25 flights.",
        icon: Shield,
        progress: totalFlights,
        target: 25,
        unlocked: totalFlights >= 25,
        rarity: "rare",
      },
      {
        title: "Frequent Flyer",
        description: "Log 50 flights.",
        icon: Star,
        progress: totalFlights,
        target: 50,
        unlocked: totalFlights >= 50,
        rarity: "rare",
      },
      {
        title: "Jet Setter",
        description: "Log 100 flights.",
        icon: Rocket,
        progress: totalFlights,
        target: 100,
        unlocked: totalFlights >= 100,
        rarity: "epic",
      },
      {
        title: "FlightLoggy Legend",
        description: "Log 250 flights.",
        icon: Trophy,
        progress: totalFlights,
        target: 250,
        unlocked: totalFlights >= 250,
        rarity: "legendary",
      },
      {
        title: "Long Hauler",
        description: "Fly 50,000 miles.",
        icon: Route,
        progress: totalMiles,
        target: 50000,
        unlocked: totalMiles >= 50000,
        rarity: "rare",
      },
      {
        title: "Around the World",
        description: "Fly more than Earth’s circumference.",
        icon: Globe2,
        progress: totalMiles,
        target: 24901,
        unlocked: totalMiles >= 24901,
        rarity: "epic",
      },
      {
        title: "Airline Collector",
        description: "Fly 10 different airlines.",
        icon: Building2,
        progress: airlinesFlown,
        target: 10,
        unlocked: airlinesFlown >= 10,
        rarity: "rare",
      },
      {
        title: "Border Hopper",
        description: "Visit 5 countries.",
        icon: Globe2,
        progress: countriesVisited,
        target: 5,
        unlocked: countriesVisited >= 5,
        rarity: "common",
      },
      {
        title: "World Explorer",
        description: "Visit 25 countries.",
        icon: MapPin,
        progress: countriesVisited,
        target: 25,
        unlocked: countriesVisited >= 25,
        rarity: "epic",
      },
      {
        title: "Global Citizen",
        description: "Visit 50 countries.",
        icon: Trophy,
        progress: countriesVisited,
        target: 50,
        unlocked: countriesVisited >= 50,
        rarity: "legendary",
      },
    ];
    
    const unlockedAchievements = achievements.filter(
      (achievement) => achievement.unlocked
    ).length;

    const achievementProgress = Math.round(
      (unlockedAchievements / achievements.length) * 100
    );

    const earnedAchievements = achievements.filter(
      (achievement) => achievement.unlocked
    );
    
    const lockedAchievements = achievements
      .filter((achievement) => !achievement.unlocked)
      .sort((a, b) => {
        const progressA = a.progress / a.target;
        const progressB = b.progress / b.target;
    
        return progressB - progressA;
      });
    
    const featuredAchievements = [
      ...earnedAchievements.slice(0, 3),
      ...lockedAchievements.slice(0, 3),
    ];

    return (
      <main className="page-container">
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-bold text-white">Profile</h1>
          <p className="text-slate-400">
            Your aviation identity, milestones, achievements, and account settings.
          </p>
        </div>
    
        {/* Profile Hero */}
        <section className="glass-card relative mb-6 overflow-hidden p-0">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-sky-500/15 to-transparent" />
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-sky-500/10 blur-3xl" />
    
          <div className="relative p-6 sm:p-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                <div className="flex h-36 w-36 shrink-0 items-center justify-center overflow-hidden rounded-[2rem] bg-gradient-to-br from-sky-400/20 to-cyan-400/10 ring-1 ring-sky-400/30 shadow-2xl shadow-sky-950/40">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt="Profile"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-5xl font-bold text-sky-300">
                      {initials}
                    </span>
                  )}
                </div>
    
                <div className="min-w-0">
                  <p className="mb-2 text-sm font-semibold uppercase tracking-[0.25em] text-sky-300">
                    FlightLoggy Passport
                  </p>
    
                  <h2 className="truncate text-4xl font-bold text-white">
                    {displayName || "New Traveler"}
                  </h2>
    
                  <p className="mt-2 truncate text-sm text-slate-400">{email}</p>
    
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span
                      className={`inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm ${travelerRank.color}`}
                    >
                      <RankIcon className="h-4 w-4" />
                      {travelerRank.name}
                    </span>
    
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-slate-300">
                      <CalendarDays className="h-4 w-4 text-sky-300" />
                      Member since {memberSince}
                    </span>
    
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-slate-300">
                      <Trophy className="h-4 w-4 text-yellow-300" />
                      {unlockedAchievements}/{achievements.length} achievements
                    </span>
                  </div>
                </div>
              </div>
    
              <button
                type="button"
                onClick={() => {
                  setDeleteConfirmText("");
                  setResetMessage("");
                  setShowAccountModal(true);
                }}
                className="rounded-xl border border-sky-400/30 bg-sky-500/10 px-5 py-3 text-sm font-semibold text-sky-300 transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.02] hover:bg-sky-500/20"
              >
                Edit profile
              </button>
            </div>
    
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "Flights", value: totalFlights.toLocaleString(), icon: Plane },
                { label: "Miles", value: totalMiles.toLocaleString(), icon: Route },
                { label: "Airlines", value: airlinesFlown.toLocaleString(), icon: Building2 },
                { label: "Countries", value: countriesVisited.toLocaleString(), icon: Globe2 },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-white/10 bg-white/5 p-5"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-sm text-slate-400">{item.label}</p>
                    <item.icon className="h-4 w-4 text-sky-300" />
                  </div>
                  <p className="text-3xl font-bold text-white">{item.value}</p>
                </div>
              ))}
            </div>
    
            {profileMessage && (
              <p className="mt-5 rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-slate-300">
                {profileMessage}
              </p>
            )}
          </div>
        </section>
    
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
    
            {/* Achievements */}
            <section className="glass-card p-6">
              <div className="mb-5 flex items-center justify-between gap-4">
              <div>
  <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-300">
    Achievement Collection
  </p>
  <h2 className="mt-2 text-2xl font-bold text-white">
    {achievementProgress}% complete
  </h2>
  <p className="mt-1 text-sm text-slate-400">
    {unlockedAchievements} of {achievements.length} badges unlocked.
  </p>
</div>
    
<span className="rounded-full border border-yellow-400/20 bg-yellow-500/10 px-3 py-1 text-sm font-semibold text-yellow-300">
  {unlockedAchievements}/{achievements.length}
</span>
              </div>
    
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {featuredAchievements.map((achievement) => {
                  const AchievementIcon = achievement.icon;
                  const rarityStyle = getAchievementRarityStyle(achievement.rarity);
    
                  return (
                    <div
                      key={achievement.title}
                      className={`rounded-2xl border p-5 transition ${
                        achievement.unlocked
                          ? `${rarityStyle} shadow-lg shadow-sky-950/20`
                          : "border-white/10 bg-white/[0.03] opacity-70"
                      }`}
                    >
                      <div
                        className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl ring-1 ${
                          achievement.unlocked
                            ? "bg-sky-500/15 text-sky-300 ring-sky-400/30"
                            : "bg-white/5 text-slate-500 ring-white/10"
                        }`}
                      >
                        {achievement.unlocked ? (
                          <AchievementIcon className="h-5 w-5" />
                        ) : (
                          <Lock className="h-5 w-5" />
                        )}
                      </div>
    
                      <p className="font-semibold text-white">
                        {achievement.title}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-400">
                        {achievement.description}
                      </p>
                      {!achievement.unlocked && (
  <div className="mt-4">

    <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
      <div
        className="h-full rounded-full bg-sky-400 transition-all"
        style={{
          width: `${Math.min(
            (achievement.progress / achievement.target) * 100,
            100
          )}%`,
        }}
      />
    </div>
  </div>
)}
    
    {achievement.unlocked ? (
  <p className="mt-5 text-xs font-semibold uppercase tracking-[0.25em] text-sky-300">
    Earned
  </p>
) : (
  <p className="mt-5 text-xs font-semibold uppercase tracking-[0.25em] text-slate-500">
    {achievement.progress.toLocaleString()} /{" "}
    {achievement.target.toLocaleString()}
  </p>
)}
                    </div>
                  );
                })}
              </div>
              <div className="mt-5 flex justify-center">
              <button
  type="button"
  onClick={() => setShowAchievementsModal(true)}
  className="rounded-xl border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
>
  Achievement Library
</button>
</div>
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
  <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 px-4 backdrop-blur-sm">
    <div className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-3xl border border-white/10 bg-slate-950 p-6 shadow-2xl shadow-sky-950/40">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-300">
            Achievement Library
          </p>
          <h2 className="mt-2 text-2xl font-bold text-white">
            {achievementProgress}% complete
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            {unlockedAchievements} of {achievements.length} badges unlocked.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAchievementsModal(false)}
          className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
        >
          Close
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {achievements.map((achievement) => {
          const AchievementIcon = achievement.icon;
          const rarityStyle = getAchievementRarityStyle(achievement.rarity);

          return (
            <div
              key={achievement.title}
              className={`rounded-2xl border p-5 transition ${
                achievement.unlocked
                  ? `${rarityStyle} shadow-lg shadow-sky-950/20`
                  : "border-white/10 bg-white/[0.03] opacity-70"
              }`}
            >
              <div className="mb-4 flex items-center justify-between">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                    achievement.unlocked
                      ? "bg-white/10 ring-1 ring-white/10"
                      : "bg-white/5 ring-1 ring-white/10"
                  }`}
                >
                  {achievement.unlocked ? (
                    <AchievementIcon className="h-5 w-5" />
                  ) : (
                    <Lock className="h-5 w-5 text-slate-500" />
                  )}
                </div>

                <span
                  className={`text-xs font-semibold uppercase ${
                    achievement.unlocked ? "" : "text-slate-500"
                  }`}
                >
                  {achievement.rarity}
                </span>
              </div>

              <h3 className="font-semibold text-white">{achievement.title}</h3>
              <p className="mt-1 text-sm text-slate-400">
                {achievement.description}
              </p>

              {!achievement.unlocked && (
                <div className="mt-4">
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-sky-400 transition-all"
                      style={{
                        width: `${Math.min(
                          (achievement.progress / achievement.target) * 100,
                          100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              {achievement.unlocked ? (
                <p className="mt-5 text-xs font-semibold uppercase tracking-[0.25em] text-sky-300">
                  Earned
                </p>
              ) : (
                <p className="mt-5 text-xs font-semibold uppercase tracking-[0.25em] text-slate-500">
                  {achievement.progress.toLocaleString()} /{" "}
                  {achievement.target.toLocaleString()}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  </div>
)}
      </main>
    );
}
