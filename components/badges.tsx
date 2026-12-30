import {
  Armchair,
  Award,
  BadgeCheck,
  Building2,
  CalendarDays,
  Clock,
  Flag,
  Globe2,
  Handshake,
  Heart,
  Hourglass,
  House,
  Lock,
  MapPin,
  Moon,
  MoonStar,
  MoveRight,
  Plane,
  PlaneTakeoff,
  Repeat,
  Rocket,
  Route,
  Shield,
  Shuffle,
  Stamp,
  Star,
  Sunrise,
  TowerControl,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import type { Achievement, AchievementId, Rarity } from "@/lib/achievements";
import { formatDate } from "@/lib/flight-format";

const icons: Record<AchievementId, LucideIcon> = {
  "first-flight": Plane,
  explorer: BadgeCheck,
  aviator: Shield,
  "frequent-flyer": Star,
  "jet-setter": Rocket,
  legend: Trophy,
  "short-hop": MoveRight,
  "going-long": PlaneTakeoff,
  "ultra-long-haul": Hourglass,
  "around-the-world": Globe2,
  "long-hauler": Route,
  "to-the-moon": MoonStar,
  "early-bird": Sunrise,
  "red-eye": Moon,
  "day-in-the-air": Clock,
  "week-in-the-air": CalendarDays,
  connecting: Shuffle,
  "all-year-round": Award,
  "first-border": Stamp,
  "border-hopper": Flag,
  "world-explorer": MapPin,
  "global-citizen": Globe2,
  "airport-collector": TowerControl,
  "there-and-back": Repeat,
  "second-home": House,
  "airline-collector": Building2,
  "loyal-flyer": Heart,
  "type-collector": Plane,
  "old-friend": Handshake,
  "turning-left": Armchair,
};

const ink: Record<Rarity, string> = {
  common: "text-sky-300",
  rare: "text-emerald-300",
  epic: "text-violet-300",
  legendary: "text-amber-300",
};

const tilts = [-7, 4, -3, 6, -5, 3];

/** An earned badge, as a stamp in the passport. */
export function BadgeStamp({ badge, index }: { badge: Achievement; index: number }) {
  const Icon = icons[badge.id];

  return (
    <li
      className={`stamp flex aspect-square w-full max-w-36 flex-col items-center justify-center gap-1.5 justify-self-center border-[3px] border-double border-current p-2 text-center ${ink[badge.rarity]} ${
        index % 2 ? "rounded-2xl" : "rounded-full"
      }`}
      style={{ "--tilt": `${tilts[index % tilts.length]}deg`, "--delay": `${index * 90}ms` } as React.CSSProperties}
    >
      <Icon className="h-5 w-5 shrink-0" aria-hidden />
      <span className="max-w-24 text-xs font-bold leading-tight">{badge.title}</span>
      {badge.earnedOn && (
        <span className="text-[0.6875rem] leading-none opacity-80">{formatDate(badge.earnedOn, "short")}</span>
      )}
    </li>
  );
}

export function BadgeCard({ badge }: { badge: Achievement }) {
  const Icon = badge.unlocked ? icons[badge.id] : Lock;

  return (
    <li
      className={`flex gap-4 rounded-2xl border p-4 ${
        badge.unlocked ? "border-white/15 bg-white/[0.06]" : "border-white/10 bg-white/[0.02]"
      }`}
    >
      <Icon
        className={`mt-0.5 h-5 w-5 shrink-0 ${badge.unlocked ? ink[badge.rarity] : "text-slate-500"}`}
        aria-hidden
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <h4 className="font-semibold text-white">{badge.title}</h4>
          <span className={`text-xs capitalize ${badge.unlocked ? ink[badge.rarity] : "text-slate-400"}`}>
            {badge.rarity}
          </span>
        </div>
        <p className="mt-1 text-sm text-slate-400">{badge.description}</p>

        {badge.unlocked ? (
          <p className="mt-3 text-sm text-slate-300">
            Earned{badge.earnedOn && ` on ${formatDate(badge.earnedOn, "short")}`}
          </p>
        ) : (
          <div className="mt-3 flex items-center gap-3">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-sky-400"
                style={{ width: `${(badge.progress / badge.target) * 100}%` }}
              />
            </div>
            <span className="text-xs tabular-nums text-slate-300">
              {badge.progress.toLocaleString("en-US")} / {badge.target.toLocaleString("en-US")}
            </span>
          </div>
        )}
      </div>
    </li>
  );
}

export function BadgeIcon({ badge }: { badge: Pick<Achievement, "id" | "rarity"> }) {
  const Icon = icons[badge.id];

  return <Icon className={`h-5 w-5 shrink-0 ${ink[badge.rarity]}`} aria-hidden />;
}
