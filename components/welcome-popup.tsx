"use client";

import Link from "next/link";
import { Plane, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function WelcomePopup() {
  const [open, setOpen] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    async function checkWelcomeStatus() {
      const supabase = createClient();

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setChecking(false);
        return;
      }

      if (!user.user_metadata?.welcome_shown) {
        setOpen(true);
      }

      setChecking(false);
    }

    checkWelcomeStatus();
  }, []);

  async function closeWelcome() {
    setOpen(false);

    const supabase = createClient();

    await supabase.auth.updateUser({
      data: {
        welcome_shown: true,
      },
    });
  }

  if (checking || !open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 px-4 backdrop-blur-sm">
      <div className="relative w-full max-w-lg animate-[welcomePop_0.28s_ease-out] overflow-hidden rounded-3xl border border-sky-400/20 bg-slate-950 p-6 shadow-2xl shadow-sky-950/40">
        <button
          type="button"
          onClick={closeWelcome}
          className="absolute right-4 top-4 rounded-full p-2 text-slate-400 transition hover:bg-white/5 hover:text-white"
          aria-label="Close welcome message"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-sky-500/10 blur-3xl" />

        <div className="relative">
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-500/10 ring-1 ring-sky-400/30">
            <Plane className="h-7 w-7 text-sky-300" />
          </div>

          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.25em] text-sky-300">
            Welcome aboard
          </p>

          <h2 className="text-3xl font-bold text-white">
            Your aviation logbook is ready.
          </h2>

          <p className="mt-4 text-sm leading-relaxed text-slate-300">
            FlightLoggy helps you track flights, aircraft, airlines, airports,
            miles, hours, and travel stats in one clean place.
          </p>

          <div className="mt-5 grid gap-3 text-sm text-slate-300">
            <div className="rounded-xl border border-white/10 bg-white/5 p-3">
              ✈️ Add your first flight
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-3">
              🌍 Explore your route map and stats
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-3">
              🧑‍✈️ Customize your profile
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/add-flight"
              onClick={closeWelcome}
              className="inline-flex flex-1 justify-center rounded-xl bg-sky-500 px-5 py-3 text-sm font-semibold text-slate-950 transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.02] hover:bg-sky-400"
            >
              Add first flight
            </Link>

            <button
              type="button"
              onClick={closeWelcome}
              className="inline-flex flex-1 justify-center rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-300 transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.02] hover:bg-white/10 hover:text-white"
            >
              Explore first
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
