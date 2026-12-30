"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { profileHref, usernameProblem } from "@/lib/public-profile";
import { createClient } from "@/lib/supabase/client";

const parts = [
  { key: "show_years", label: "Flights per year" },
  { key: "show_airlines", label: "Airlines" },
  { key: "show_aircraft", label: "Aircraft types" },
  { key: "show_photo", label: "Profile photo" },
  {
    key: "show_badges",
    label: "Badges",
    warning: "Some tell a little more, such as that you flew at night or in business class.",
  },
  {
    key: "show_places",
    label: "Map, airports and routes",
    warning: "The airport you use most can tell people where you live.",
  },
] as const;

type Settings = { username: string; is_public: boolean } & Record<(typeof parts)[number]["key"], boolean>;

const empty: Settings = {
  username: "",
  is_public: false,
  show_years: true,
  show_airlines: true,
  show_aircraft: true,
  show_photo: false,
  show_badges: false,
  show_places: false,
};
const columns = Object.keys(empty).join(", ");
const button = "rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:opacity-50";
const quiet = `${button} border border-white/10 bg-white/5 text-slate-200 hover:bg-white/10`;
const strong = `${button} bg-sky-500 text-slate-950 hover:bg-sky-400`;

/** Where a person sets up their public profile and turns it on or off. */
export function PublicProfileSettings() {
  const [userId, setUserId] = useState("");
  const [saved, setSaved] = useState<Settings | null>(null);
  const [draft, setDraft] = useState(empty);
  const [state, setState] = useState<"loading" | "failed" | "ready" | "busy">("loading");
  const [message, setMessage] = useState<{ text: string; bad?: boolean } | null>(null);

  useEffect(() => {
    let current = true;

    async function load() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      const { data, error } = await supabase
        .from("public_profiles")
        .select(columns)
        .eq("user_id", user.id)
        .maybeSingle<Settings>();

      if (!current) return;
      setUserId(user.id);
      setSaved(data);
      if (data) setDraft(data);
      setState(error ? "failed" : "ready");
    }

    load().catch(() => current && setState("failed"));

    return () => {
      current = false;
    };
  }, []);

  async function save(next: Settings, done: string) {
    setState("busy");
    setMessage(null);

    const { error } = await createClient()
      .from("public_profiles")
      .upsert({ user_id: userId, ...next });

    setState("ready");
    if (error) {
      const text = error.code === "23505" ? "This username is taken. Try another one." : error.message;
      setMessage({ text, bad: true });
      return;
    }
    setSaved(next);
    setMessage({ text: done });
  }

  // The page is still loading when the browser looks for this section.
  useEffect(() => {
    if (window.location.hash === "#public-profile") document.getElementById("public-profile")?.scrollIntoView();
  }, []);

  // Only its own buttons change who can see the profile, never the form.
  const isPublic = saved?.is_public ?? false;
  const edited: Settings = { ...draft, is_public: isPublic };
  const changed = !saved || (Object.keys(empty) as (keyof Settings)[]).some((key) => edited[key] !== saved[key]);
  const busy = state === "busy";

  function submit(event: React.FormEvent) {
    event.preventDefault();

    const problem = usernameProblem(draft.username);
    if (problem) {
      setMessage({ text: problem, bad: true });
      return;
    }
    save(edited, isPublic ? "Saved. Visitors see the change now." : "Saved. Your profile is still private.");
  }

  /** Changes only who can see the profile. Unsaved edits stay in the form. */
  async function setPublic(is_public: boolean) {
    if (!saved) return;

    await save({ ...saved, is_public }, is_public ? "Your profile is public." : "Your profile is private again.");
  }

  async function copyLink() {
    if (!saved) return;

    const address = window.location.origin + profileHref(saved.username);
    try {
      await navigator.clipboard.writeText(address);
      setMessage({ text: "Link copied." });
    } catch {
      setMessage({ text: address });
    }
  }

  return (
    <section id="public-profile" className="glass-card scroll-mt-24 p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="text-lg font-semibold text-white">Public profile</h2>
        {state !== "loading" && state !== "failed" && (
          <p className="text-sm text-slate-300">{isPublic ? "Anyone with the link can see it" : "Private"}</p>
        )}
      </div>
      <p className="mt-2 max-w-prose text-sm leading-relaxed text-slate-400">
        A page with your totals that you can share. It never shows your email, flight numbers, dates, times, seats, tail
        numbers or notes. New flights count a week after you flew.
      </p>

      {state === "loading" ? (
        <p className="mt-5 text-sm text-slate-400">Loading...</p>
      ) : state === "failed" ? (
        <p className="mt-5 text-sm text-red-300">These settings could not be loaded. Reload the page to try again.</p>
      ) : (
        <form onSubmit={submit} className="mt-5 space-y-5">
          <div>
            <label htmlFor="username" className="mb-2 block text-sm text-sky-200">
              Username
            </label>
            <div className="flex max-w-md items-center rounded-xl border border-white/10 bg-white/5 pl-4 text-sm focus-within:border-sky-400/50">
              <span className="shrink-0 text-slate-400">flightloggy.com/u/</span>
              <input
                id="username"
                value={draft.username}
                onChange={(e) => setDraft({ ...draft, username: e.target.value.toLowerCase().trim() })}
                maxLength={30}
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="your-name"
                className="w-full min-w-0 bg-transparent py-2.5 pr-4 text-white placeholder:text-slate-500 focus:outline-none"
              />
            </div>
          </div>

          <fieldset>
            <legend className="mb-2 text-sm text-sky-200">Also show</legend>
            <div className="space-y-2.5">
              {parts.map((part) => (
                <label key={part.key} className="flex items-start gap-3 text-sm text-slate-200">
                  <input
                    type="checkbox"
                    checked={draft[part.key]}
                    onChange={(e) => setDraft({ ...draft, [part.key]: e.target.checked })}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-sky-400"
                  />
                  <span>
                    {part.label}
                    {"warning" in part && <span className="block text-slate-400">{part.warning}</span>}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="flex flex-wrap gap-3">
            {changed && (
              <button type="submit" disabled={busy} className={strong}>
                {saved ? "Save changes" : "Save and keep private"}
              </button>
            )}
            {saved && (
              <Link href={profileHref(saved.username)} className={quiet}>
                {isPublic ? "View profile" : "Preview"}
              </Link>
            )}
            {isPublic && (
              <button type="button" onClick={copyLink} className={quiet}>
                Copy link
              </button>
            )}
            {isPublic ? (
              <button type="button" disabled={busy} onClick={() => setPublic(false)} className={quiet}>
                Make private
              </button>
            ) : (
              saved &&
              !changed && (
                <button type="button" disabled={busy} onClick={() => setPublic(true)} className={strong}>
                  Make public
                </button>
              )
            )}
          </div>
        </form>
      )}

      <p role="status" className={`mt-4 text-sm empty:hidden ${message?.bad ? "text-red-300" : "text-slate-300"}`}>
        {message?.text}
      </p>
    </section>
  );
}
