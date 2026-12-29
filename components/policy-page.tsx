import type { ReactNode } from "react";
import { BackToHomeLink } from "@/components/back-to-home-link";

export const policyLinkClass = "text-sky-300 underline underline-offset-2 hover:text-sky-200";

export function PolicyPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <main className="page-container">
      <div className="glass-card mx-auto max-w-3xl p-8">
        <h1 className="mb-4 text-3xl font-bold text-white">{title}</h1>
        <p className="mb-6 text-sm text-slate-400">Last updated: {updated}</p>
        <div className="space-y-5 text-sm leading-relaxed text-slate-300">{children}</div>
        <BackToHomeLink />
      </div>
    </main>
  );
}

export function PolicySection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 text-lg font-semibold text-white">{title}</h2>
      <div className="space-y-2 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5">{children}</div>
    </section>
  );
}
