"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { BadgeIcon } from "@/components/badges";
import type { Achievement } from "@/lib/achievements";
import { BADGES_EARNED } from "@/lib/celebrate";

const VISIBLE_MS = 12_000;
const NAMED = 3;

/** Shows new badges after a flight is saved. It stays while the pointer or focus is on it. */
export function BadgeNotice() {
  const [badges, setBadges] = useState<Achievement[]>([]);
  const [held, setHeld] = useState(false);
  const close = () => {
    setBadges([]);
    setHeld(false);
  };

  useEffect(() => {
    const show = (event: Event) => setBadges((event as CustomEvent<Achievement[]>).detail);

    window.addEventListener(BADGES_EARNED, show);
    return () => window.removeEventListener(BADGES_EARNED, show);
  }, []);

  useEffect(() => {
    if (badges.length === 0 || held) return;

    const timer = setTimeout(() => setBadges([]), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [badges, held]);

  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-4 z-[90] flex justify-end">
      {badges.length > 0 && (
        <div
          key={badges.map((item) => item.id).join()}
          onMouseEnter={() => setHeld(true)}
          onMouseLeave={() => setHeld(false)}
          onFocus={() => setHeld(true)}
          onBlur={() => setHeld(false)}
          className="notice-in pointer-events-auto w-full max-w-sm rounded-2xl border border-sky-300/30 bg-slate-900 p-5 shadow-2xl shadow-black/50"
        >
          <div className="flex items-start justify-between gap-4">
            <p className="font-semibold text-white">
              {badges.length === 1 ? "You earned a new badge" : `You earned ${badges.length} new badges`}
            </p>
            <button
              type="button"
              onClick={close}
              aria-label="Close"
              className="-m-1 rounded-full p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <ul className="mt-3 space-y-3">
            {badges.slice(0, NAMED).map((badge) => (
              <li key={badge.id} className="flex gap-3">
                <BadgeIcon badge={badge} />
                <div>
                  <p className="text-sm font-semibold leading-5 text-white">{badge.title}</p>
                  <p className="text-sm text-slate-400">{badge.description}</p>
                </div>
              </li>
            ))}
          </ul>
          {badges.length > NAMED && (
            <p className="mt-3 text-sm text-slate-400">And {badges.length - NAMED} more.</p>
          )}

          <Link
            href="/profile"
            onClick={close}
            className="mt-4 inline-block text-sm font-semibold text-sky-300 hover:text-sky-200"
          >
            See your passport
          </Link>
        </div>
      )}
    </div>
  );
}
