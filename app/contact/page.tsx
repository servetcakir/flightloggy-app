import { Mail } from "lucide-react";
import { BackToHomeLink } from "@/components/back-to-home-link";

export default function ContactPage() {
  return (
    <main className="page-container">
      <div className="glass-card mx-auto max-w-2xl p-8">
        <div className="mb-6 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-500/10 ring-1 ring-sky-400/30">
            <Mail className="h-6 w-6 text-sky-300" />
          </div>

          <div>
            <h1 className="text-3xl font-bold text-white">Contact</h1>
            <p className="mt-1 text-sm text-slate-400">
              Questions, feedback, or bug reports? Reach out anytime.
            </p>
          </div>
        </div>

        <a
          href="mailto:support@flightloggy.com"
          className="inline-flex rounded-xl bg-sky-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-sky-400"
        >
          support@flightloggy.com
        </a>

        <BackToHomeLink />
      </div>
    </main>
  );
}
