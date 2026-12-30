import Link from "next/link";
import type { ReactNode } from "react";
import { BadgeStamp } from "@/components/badges";
import { latestEarned, type Achievement } from "@/lib/achievements";
import { passportLine } from "@/lib/passport";

const STAMPS = 6;

type PassportProps = {
  name: string;
  email?: string;
  photo: ReactNode;
  rank: ReactNode;
  memberSince: string;
  totals: { label: string; value: number }[];
  achievements: Achievement[];
  /** Left out where there is nothing to edit, as in the sample on the home page. */
  onEdit?: () => void;
  onShowAll: () => void;
};

export function Passport({
  name,
  email,
  photo,
  rank,
  memberSince,
  totals,
  achievements,
  onEdit,
  onShowAll,
}: PassportProps) {
  const earned = latestEarned(achievements);

  return (
    <section
      aria-label="FlightLoggy passport"
      className="grid grid-cols-1 overflow-hidden rounded-3xl border border-sky-300/20 bg-slate-900 shadow-2xl shadow-sky-950/50 lg:grid-cols-2"
    >
      <div className="passport-page flex flex-col p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <h2 className="font-semibold text-sky-200">FlightLoggy Passport</h2>
          {onEdit && (
            <button
              type="button"
              onClick={onEdit}
              className="shrink-0 rounded-lg border border-sky-300/30 bg-slate-900/60 px-3 py-1.5 text-sm font-semibold text-sky-200 transition hover:bg-sky-500/20"
            >
              Edit profile
            </button>
          )}
        </div>

        <div className="mt-6 flex flex-col gap-6 sm:flex-row">
          <div className="flex h-40 w-32 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-sky-950 ring-1 ring-sky-300/30">
            {photo}
          </div>

          <dl className="min-w-0 flex-1 space-y-3">
            <div>
              <dt className="text-xs text-sky-200/70">Name</dt>
              <dd className="break-words text-2xl font-bold leading-tight text-white">{name}</dd>
              {email && <dd className="truncate text-sm text-slate-400">{email}</dd>}
            </div>
            <div className="flex flex-wrap gap-x-8 gap-y-3">
              <div>
                <dt className="text-xs text-sky-200/70">Rank</dt>
                <dd className="mt-0.5">{rank}</dd>
              </div>
              <div>
                <dt className="text-xs text-sky-200/70">Member since</dt>
                <dd className="mt-0.5 text-white">{memberSince}</dd>
              </div>
            </div>
          </dl>
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-4">
          {totals.map((item) => (
            <div key={item.label}>
              <dt className="text-xs text-sky-200/70">{item.label}</dt>
              <dd className="text-xl font-bold tabular-nums text-white">{item.value.toLocaleString("en-US")}</dd>
            </div>
          ))}
        </dl>

        <p
          aria-hidden
          className="mt-auto overflow-hidden whitespace-nowrap pt-8 font-mono text-xs tracking-[0.12em] text-sky-100/50"
        >
          {passportLine(name)}
        </p>
      </div>

      <div className="passport-page passport-fold flex flex-col p-6 sm:p-8">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-semibold text-sky-200">Stamps</h2>
          <p className="text-sm text-slate-300">
            {earned.length} of {achievements.length} badges
          </p>
        </div>

        {earned.length > 0 ? (
          <ul className="my-auto grid grid-cols-2 gap-5 py-6 sm:grid-cols-3">
            {earned.slice(0, STAMPS).map((badge, index) => (
              <BadgeStamp key={badge.id} badge={badge} index={index} />
            ))}
          </ul>
        ) : (
          <p className="my-auto py-12 text-center text-slate-300">
            Your first flight earns your first stamp.{" "}
            <Link href="/add-flight" className="font-semibold text-sky-300 hover:text-sky-200">
              Add a flight
            </Link>
          </p>
        )}

        <button
          type="button"
          onClick={onShowAll}
          className="self-start text-sm font-semibold text-sky-300 hover:text-sky-200"
        >
          See all badges
        </button>
      </div>
    </section>
  );
}
