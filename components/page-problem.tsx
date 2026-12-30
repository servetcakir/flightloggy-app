"use client";

import { useEffect } from "react";
import { shouldReload } from "@/lib/stale-page";

/** Shown in place of a page that broke. Reloads by itself when the site was updated while the tab was open. */
export function PageProblem({ error }: { error: Error }) {
  useEffect(() => {
    try {
      if (shouldReload(error, window.sessionStorage)) window.location.reload();
    } catch {
      // Storage is blocked. The button below still works.
    }
  }, [error]);

  return (
    <main className="page-container text-white">
      <h1 className="mb-2 text-3xl font-bold">This page did not load</h1>
      <p className="mb-6 max-w-xl text-slate-400">
        Reload it to try again. Your saved flights are safe.
      </p>
      {/* A full load, because the files this tab has may be from an older version. */}
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
      >
        Reload page
      </button>
    </main>
  );
}
