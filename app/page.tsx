"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { RevealOnScroll } from "@/components/reveal-on-scroll";
import Link from "next/link";
import {
  Building2,
  Clock,
  MapPin,
  NotebookText,
  Plane,
  Route,
} from "lucide-react";

const features = [
  {
    icon: Route,
    title: "Route & Miles Tracking",
    description:
      "Log every route and automatically calculate your flown miles using real airport coordinates.",
  },
  {
    icon: Clock,
    title: "Timezone-Aware Durations",
    description:
      "Track realistic flight durations across time zones, even on long-haul international routes.",
  },
  {
    icon: Building2,
    title: "Airline History",
    description:
      "See which airlines you fly most, complete with airline logos and clean visual stats.",
  },
  {
    icon: MapPin,
    title: "Airport Collection",
    description:
      "Build a personal record of every airport you have visited around the world.",
  },
  {
    icon: Plane,
    title: "Aircraft Types",
    description:
      "Track every aircraft type you have flown, from regional jets to widebody long-haul aircraft.",
  },
  {
    icon: NotebookText,
    title: "Flight Notes",
    description:
      "Save memories, trip details, seat notes, delays, upgrades, or anything worth remembering.",
  },
];

const highlights = [
  { value: "Routes", label: "Track every city pair" },
  { value: "Stats", label: "Airlines, aircraft, airports" },
  { value: "Memories", label: "Notes for every flight" },
];

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    async function checkUser() {
      const supabase = createClient();

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        router.push("/dashboard");
      }
    }

    checkUser();
  }, [router]);

  return (
    <main>
      <section className="page-container relative overflow-hidden pb-16 pt-12 sm:pt-20">
  <div className="pointer-events-none absolute inset-0 -z-10">
    <div className="absolute left-1/2 top-10 h-72 w-72 -translate-x-1/2 rounded-full bg-sky-500/10 blur-3xl" />
    <Plane className="absolute right-8 top-16 h-64 w-64 rotate-12 text-sky-400/[0.04] sm:right-20 sm:h-80 sm:w-80" />
    <Route className="absolute bottom-8 left-6 h-52 w-52 -rotate-12 text-cyan-300/[0.035] sm:left-20" />
  </div>
        <div className="mx-auto max-w-5xl text-center">

          <h1 className="mb-6 text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-7xl">
            Your flights deserve{" "}
            <span className="bg-gradient-to-r from-sky-300 via-cyan-300 to-blue-300 bg-clip-text text-transparent">
              more than a spreadsheet
            </span>
          </h1>

          <p className="mx-auto mb-10 max-w-3xl text-lg leading-relaxed text-slate-300 sm:text-xl">
            FlightLoggy helps aviation lovers build a beautiful personal flight
            history with routes, miles, aircraft, airlines, notes, time zones,
            and stats — all in one clean logbook.
          </p>

          <div className="flex items-center justify-center">
            <Link
              href="/auth"
              className="rounded-xl bg-sky-500 px-8 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-sky-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.02] hover:bg-sky-400 hover:shadow-sky-400/30"
            >
              Start Tracking Flights
            </Link>
          </div>

          <div className="mx-auto mt-14 grid max-w-3xl grid-cols-1 gap-4 border-t border-white/10 pt-10 sm:grid-cols-3">
          {highlights.map((stat, index) => (
  <RevealOnScroll key={stat.label} delay={`${index * 120}ms`}>
    <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
      <p className="text-2xl font-bold text-white sm:text-3xl">
        {stat.value}
      </p>
      <p className="mt-1 text-sm text-slate-400">{stat.label}</p>
    </div>
  </RevealOnScroll>
))}
          </div>
        </div>
      </section>

      {/* Dashboard Preview */}
<section className="page-container pb-20">
  <div className="mx-auto max-w-5xl">
    <div className="mb-8 text-center">
      <h2 className="mb-3 text-2xl font-bold text-white sm:text-3xl">
        Your flying history, organized beautifully
      </h2>
      <p className="mx-auto max-w-2xl text-slate-400">
        FlightLoggy turns your flights into a clean dashboard with totals,
        rankings, routes, aircraft, airlines, and personal memories.
      </p>
    </div>

    <div className="glass-card overflow-hidden">
      <div className="border-b border-white/10 px-6 py-4">
        <p className="text-sm font-medium text-sky-300">Dashboard Preview</p>
        <h3 className="text-xl font-semibold text-white">
          Personal Flight Overview
        </h3>
      </div>

      <div className="grid gap-4 p-6 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Flights", value: "42" },
          { label: "Miles Flown", value: "38,540" },
          { label: "Hours Logged", value: "112.5" },
          { label: "Airports", value: "26" },
        ].map((item, index) => (
          <RevealOnScroll key={item.label} delay={`${index * 100}ms`}>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <p className="text-sm text-slate-400">{item.label}</p>
              <p className="mt-2 text-2xl font-bold text-white">
                {item.value}
              </p>
            </div>
          </RevealOnScroll>
        ))}
      </div>

      <div className="grid gap-4 border-t border-white/10 p-6 lg:grid-cols-3">
        {[
          {
            title: "Top Airline",
            value: "Turkish Airlines",
            sub: "Most flown carrier",
          },
          {
            title: "Favorite Aircraft",
            value: "Boeing 787-9",
            sub: "Most common aircraft type",
          },
          {
            title: "Top Route",
            value: "IST → DFW",
            sub: "Most repeated city pair",
          },
        ].map((item, index) => (
          <RevealOnScroll key={item.title} delay={`${index * 120}ms`}>
            <div className="rounded-2xl border border-sky-400/10 bg-sky-500/5 p-5">
              <p className="text-sm font-medium text-sky-300">{item.title}</p>
              <p className="mt-2 font-semibold text-white">{item.value}</p>
              <p className="mt-1 text-sm text-slate-400">{item.sub}</p>
            </div>
          </RevealOnScroll>
        ))}
      </div>
    </div>
  </div>
</section>

{/* Why FlightLoggy */}
<section className="page-container pb-20">
  <div className="grid gap-5 lg:grid-cols-3">
    {[
      {
        quote:
          "Finally, a flight log that feels made for aviation nerds, not just spreadsheets.",
        name: "Built for AvGeeks",
      },
      {
        quote:
          "Track routes, airlines, aircraft, notes, and stats without fighting a cluttered interface.",
        name: "Clean by Design",
      },
      {
        quote:
          "Your flights become a searchable aviation timeline you can actually enjoy looking back at.",
        name: "Memory First",
      },
    ].map((item, index) => (
      <RevealOnScroll key={item.name} delay={`${index * 120}ms`}>
        <div className="glass-card-hover p-6">
          <p className="mb-4 text-sm leading-relaxed text-slate-300">
            “{item.quote}”
          </p>
          <p className="text-sm font-semibold text-sky-300">{item.name}</p>
        </div>
      </RevealOnScroll>
    ))}
  </div>
</section>

      <section className="page-container pb-20">
        <div className="mb-10 text-center">
          <h2 className="mb-3 text-2xl font-bold text-white sm:text-3xl">
            A smarter way to remember every trip
          </h2>
          <p className="mx-auto max-w-2xl text-slate-400">
            From flight hours and long-haul routes to aircraft types and personal
            notes, FlightLoggy turns your travel history into something you can
            actually explore.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((feature, index) => (
  <RevealOnScroll key={feature.title} delay={`${(index % 3) * 120}ms`}>
    <div className="glass-card-hover p-6">
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-sky-500/15 ring-1 ring-sky-400/20">
        <feature.icon className="h-5 w-5 text-sky-300" />
      </div>
      <h3 className="mb-2 text-lg font-semibold text-white">
        {feature.title}
      </h3>
      <p className="text-sm leading-relaxed text-slate-400">
        {feature.description}
      </p>
    </div>
  </RevealOnScroll>
))}
        </div>
      </section>

      <section className="page-container pb-20">
        <RevealOnScroll>
        <div className="glass-card overflow-hidden p-8 sm:p-12">
          <div className="relative flex flex-col items-center gap-6 text-center sm:flex-row sm:text-left">
            <div className="flex-1">
              <h2 className="mb-2 text-2xl font-bold text-white">
                Ready to build your aviation timeline?
              </h2>
              <p className="text-slate-400">
                Create your free account and start turning your flights into a
                clean, searchable, visual logbook.
              </p>
            </div>
            <Link
              href="/auth"
              className="shrink-0 rounded-xl bg-sky-500 px-6 py-3 text-sm font-semibold text-slate-950 transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.02] hover:bg-sky-400"
            >
              Get Started
            </Link>
          </div>
        </div>
        </RevealOnScroll>
      </section>

      <footer className="10 py-8">
      <div className="mt-12 border-t border-white/10 pt-8 text-center">

<p className="text-slate-400">
  © 2026 FlightLoggy
</p>

<p className="mt-1 text-slate-500">
  Your personal aviation logbook.
</p>


<div className="mt-5 flex flex-wrap justify-center gap-6">

  <Link
    href="/privacy"
    className="text-sm text-slate-400 transition hover:text-sky-300"
  >
    Privacy Policy
  </Link>

  <Link
    href="/terms"
    className="text-sm text-slate-400 transition hover:text-sky-300"
  >
    Terms of Service
  </Link>

  <Link
    href="/contact"
    className="text-sm text-slate-400 transition hover:text-sky-300"
  >
    Contact Us
  </Link>

</div>

<p className="mt-6 text-xs text-slate-500">
  Built with Next.js, TypeScript and Supabase.
</p>


<p className="mt-2 text-xs text-slate-600">
  Version Alpha 0.9
</p>

</div>
</footer>

    </main>
  );
}
