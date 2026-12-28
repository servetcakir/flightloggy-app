"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, Plane, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";

const loggedOutLinks = [{ href: "/", label: "Home" }];

const loggedInLinks = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/add-flight", label: "Add Flight" },
  { href: "/flights", label: "My Flights" },
  { href: "/stats", label: "Stats" },
  { href: "/map", label: "Map" },
  { href: "/profile", label: "Profile" },
];

function isActiveLink(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname.startsWith(href);
}

export function Navbar() {
  const pathname = usePathname();

  const [loggedIn, setLoggedIn] = useState(false);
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

  const navLinks = loggedIn ? loggedInLinks : loggedOutLinks;

  function renderProfileAvatar() {
    return (
      <span className="flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-900/60 ring-1 ring-sky-400/30">
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt="Profile"
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="text-[10px] font-bold text-sky-300">
            {initials}
          </span>
        )}
      </span>
    );
  }

  function renderLinkContent(link: { href: string; label: string }) {
    if (link.href === "/profile" && loggedIn) {
      return (
        <span className="flex items-center gap-2">
          {renderProfileAvatar()}
          <span>Profile</span>
        </span>
      );
    }

    return link.label;
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/70 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-4 py-4 sm:px-6 lg:px-8">
        <Link
          href={loggedIn ? "/dashboard" : "/"}
          className="group flex items-center gap-2.5 font-semibold text-white transition-colors hover:text-sky-300"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/20 ring-1 ring-sky-400/30 transition-all duration-300 group-hover:rotate-6 group-hover:scale-105 group-hover:bg-sky-500/30 group-hover:ring-sky-400/50">
            <Plane className="h-4 w-4 text-sky-300" />
          </span>
          <span>
            Flight<span className="text-sky-400">Loggy</span>
          </span>
        </Link>

        {!isAuthPage && (
          <>
            {/* Desktop nav */}
            <div className="hidden items-center gap-3 md:flex">
              <ul className="flex items-center gap-1 lg:gap-2">
                {navLinks.map((link) => {
                  const active = isActiveLink(pathname, link.href);

                  return (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className={`inline-flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 lg:px-4 ${
                          active
                            ? "bg-sky-500/20 text-sky-200 shadow-inner shadow-sky-500/10 ring-1 ring-sky-400/30"
                            : "text-slate-300 hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        {renderLinkContent(link)}
                      </Link>
                    </li>
                  );
                })}
              </ul>

              {!loggedIn && (
                <Link
                  href="/auth"
                  className="inline-flex items-center gap-2 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-sm font-medium text-emerald-300 transition-all duration-200 hover:scale-[1.02] hover:bg-emerald-500/20"
                >
                  Login
                </Link>
              )}
            </div>

            {/* Mobile menu button */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-200 transition hover:bg-white/10 md:hidden"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </>
        )}
      </nav>

      {/* Mobile dropdown */}
      {!isAuthPage && mobileOpen && (
        <div className="border-t border-white/10 bg-slate-950/95 px-4 py-4 backdrop-blur-xl md:hidden">
          <div className="mx-auto max-w-6xl space-y-2">
            {navLinks.map((link) => {
              const active = isActiveLink(pathname, link.href);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                    active
                      ? "bg-sky-500/20 text-sky-200 ring-1 ring-sky-400/30"
                      : "text-slate-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {renderLinkContent(link)}
                </Link>
              );
            })}

            {!loggedIn && (
              <Link
                href="/auth"
                className="mt-3 flex items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-300 transition hover:bg-emerald-500/20"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
