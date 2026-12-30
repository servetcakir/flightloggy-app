"use client";

import { useEffect, useRef } from "react";
import { BadgeCard } from "@/components/badges";
import type { Achievement } from "@/lib/achievements";

export function BadgeLibrary({ achievements, onClose }: { achievements: Achievement[]; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const groups = Array.from(new Set(achievements.map((item) => item.group)));
  const earned = achievements.filter((item) => item.unlocked).length;

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog?.showModal();
    document.body.style.overflow = "hidden";

    return () => {
      dialog?.close();
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && onClose()}
      aria-labelledby="badge-library-title"
      className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-5xl overflow-y-auto rounded-3xl border border-white/10 bg-slate-950 text-white shadow-2xl backdrop:bg-slate-950/80 backdrop:backdrop-blur-sm"
    >
      <div className="p-6">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2 id="badge-library-title" className="text-2xl font-bold">
              All badges
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              {earned} of {achievements.length} earned.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            Close
          </button>
        </div>

        {groups.map((group) => (
          <section key={group} className="mb-8 last:mb-0">
            <h3 className="mb-3 font-semibold text-sky-200">{group}</h3>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {achievements
                .filter((item) => item.group === group)
                .map((item) => (
                  <BadgeCard key={item.id} badge={item} />
                ))}
            </ul>
          </section>
        ))}
      </div>
    </dialog>
  );
}
