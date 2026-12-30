import type { ReactNode } from "react";

/** One topic of the Account Center: what it is on the left, what to do about it on the right. */
export function AccountSection({ id, title, intro, children }: {
  id: string;
  title: string;
  intro: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="grid scroll-mt-20 gap-x-12 gap-y-6 border-t border-white/10 py-10 lg:grid-cols-[18rem_minmax(0,1fr)]"
    >
      <div>
        <h2 id={`${id}-title`} className="text-lg font-semibold text-white">
          {title}
        </h2>
        <div className="mt-2 max-w-prose text-sm leading-relaxed text-slate-400">{intro}</div>
      </div>
      <div className="min-w-0 max-w-xl">{children}</div>
    </section>
  );
}

export type Message = { text: string; bad?: boolean } | null;

/** What came of the last action. Always on the page, so a screen reader notices when it changes. */
export function ActionMessage({ message }: { message: Message }) {
  return (
    <p role="status" className={`mt-3 text-sm empty:hidden ${message?.bad ? "text-red-300" : "text-emerald-300"}`}>
      {message?.text}
    </p>
  );
}

const button = "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:opacity-50";
export const strongButton = `${button} bg-sky-500 text-slate-950 hover:bg-sky-400`;
export const quietButton = `${button} border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10`;
export const dangerButton = `${button} border border-red-400/40 bg-red-500/10 text-red-200 hover:bg-red-500/20`;
export const textInput =
  "w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-base text-white outline-none transition placeholder:text-slate-500 focus:border-sky-400 focus:ring-1 focus:ring-sky-400 sm:text-sm";
