"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, Plane, Plus, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/flights", label: "My Flights" },
  { href: "/timeline", label: "Timeline" },
  { href: "/stats", label: "Stats" },
  { href: "/map", label: "Map" },
];

function isActiveLink(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

const mainButton =
  "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-sky-500 px-3.5 py-2 text-sm font-semibold text-slate-950 transition hover:bg-sky-400";

export function Navbar() {
  const pathname = usePathname();

  // Null until the session is read, so nobody sees the buttons of the other state first.
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null);
  const [avatarUrl, setAvatarUrl] = useState("");
  const [initials, setInitials] = useState("U");
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAuthPage = pathname === "/auth";

  function updateNavbarUser(user: User | null) {
    if (!user) {
      setAvatarUrl("");
      setInitials("U");
      return;
    }

    setAvatarUrl(user.user_metadata?.avatar_url || "");

    const source = user.user_metadata?.display_name || user.email || "U";

    const generatedInitials = source
      .split(/[.\s_-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part: string) => part.charAt(0).toUpperCase())
      .join("");

    setInitials(generatedInitials || "U");
  }

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;

    const close = (event: KeyboardEvent) => event.key === "Escape" && setMobileOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [mobileOpen]);

  useEffect(() => {
    const supabase = createClient();

    async function checkSession() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      setLoggedIn(!!session);
      updateNavbarUser(session?.user || null);
    }

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setLoggedIn(!!session);
      updateNavbarUser(session?.user || null);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const avatar = (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-sky-950 ring-1 ring-sky-400/40">
      {avatarUrl ? (
        <img src={avatarUrl} alt="" className="h-full w-full object-cover" />
      ) : (
        <span className="text-xs font-bold text-sky-300">{initials}</span>
      )}
    </span>
  );
  const onProfile = isActiveLink(pathname, "/profile");

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href={loggedIn ? "/dashboard" : "/"}
          className="flex shrink-0 items-center gap-2.5 font-semibold text-white transition-colors hover:text-sky-300"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/20 ring-1 ring-sky-400/30">
            <Plane className="h-4 w-4 text-sky-300" />
          </span>
          <span>
            Flight<span className="text-sky-400">Loggy</span>
          </span>
        </Link>

        {loggedIn === false && !isAuthPage && (
          <div className="flex items-center gap-1 sm:gap-3">
            {/* Left out on the narrowest phones. The next page has both choices. */}
            <Link
              href="/auth"
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-300 transition hover:text-white max-[359px]:hidden"
            >
              Log in
            </Link>
            <Link href="/auth?mode=signup" className={mainButton}>
              Create account
            </Link>
          </div>
        )}

        {loggedIn && !isAuthPage && (
          <div className="flex h-full items-center gap-2 lg:gap-4">
            <nav aria-label="Main" className="hidden h-full md:block">
              <ul className="flex h-full">
                {links.map((link) => {
                  const active = isActiveLink(pathname, link.href);

                  return (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        aria-current={active ? "page" : undefined}
                        className={`relative flex h-full items-center px-3 text-sm font-medium transition-colors lg:px-4 ${
                          active
                            ? "text-white after:absolute after:inset-x-3 after:-bottom-px after:h-0.5 after:bg-sky-400 lg:after:inset-x-4"
                            : "text-slate-300 hover:text-white"
                        }`}
                      >
                        {link.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <Link href="/add-flight" aria-label="Add flight" className={mainButton}>
              <Plus className="h-4 w-4" aria-hidden />
              <span>
                Add<span className="max-[359px]:hidden"> flight</span>
              </span>
            </Link>

            <Link
              href="/profile"
              aria-label="Profile"
              title="Profile"
              aria-current={onProfile ? "page" : undefined}
              className={`hidden rounded-full p-0.5 transition md:block ${
                onProfile ? "ring-2 ring-sky-400" : "hover:ring-2 hover:ring-white/30"
              }`}
            >
              {avatar}
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-200 transition hover:bg-white/10 md:hidden"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        )}
      </div>

      {/* Lies over the page, and a tap beside it closes it. */}
      {loggedIn && !isAuthPage && mobileOpen && (
        <div
          className="absolute inset-x-0 top-full h-dvh bg-slate-950/70 md:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <nav id="mobile-menu" aria-label="Main" className="border-y border-white/10 bg-slate-950 px-4 py-2 sm:px-6">
            <ul>
              {[...links, { href: "/profile", label: "Profile" }].map((link) => {
                const active = isActiveLink(pathname, link.href);

                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      className={`flex min-h-12 items-center justify-between border-l-2 pl-4 font-medium ${
                        active ? "border-sky-400 text-white" : "border-transparent text-slate-300"
                      }`}
                    >
                      {link.label}
                      {link.href === "/profile" && avatar}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      )}
    </header>
  );
}
