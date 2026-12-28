"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleResetPassword(event: React.FormEvent) {
    event.preventDefault();
    setMessage("");

    if (!email.trim()) {
      setMessage("Please enter your email address.");
      return;
    }

    setLoading(true);

    const supabase = createClient();

    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/update-password`,
    });

    setLoading(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    setSent(true);
    setMessage("Password reset link sent. Please check your email.");
  }

  return (
    <main className="page-container relative z-10 flex min-h-screen items-center justify-center">
      <div className="glass-card w-full max-w-md p-8">
        <Link
          href="/auth"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-sky-300 transition hover:text-sky-200"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to login
        </Link>

        <div className="mb-6 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-500/10 ring-1 ring-sky-400/30">
            <Mail className="h-6 w-6 text-sky-300" />
          </div>

          <div>
            <h1 className="text-3xl font-bold text-white">
              Reset password
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Enter your email and we’ll send you a reset link.
            </p>
          </div>
        </div>

        <form onSubmit={handleResetPassword} className="space-y-4">
          <div className="space-y-2">
            <label
              htmlFor="email"
              className="text-sm font-medium text-sky-200/80"
            >
              Email address
            </label>

            <input
              id="email"
              type="email"
              required
              value={email}
              disabled={sent}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400/50 focus:outline-none focus:ring-1 focus:ring-sky-400/30 disabled:opacity-70"
            />
          </div>

          {message && (
            <p
              className={`rounded-xl border p-3 text-sm ${
                sent
                  ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-300"
                  : "border-red-400/30 bg-red-500/10 text-red-300"
              }`}
            >
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || sent}
            className="w-full rounded-xl bg-sky-500 px-4 py-3 font-semibold text-slate-950 transition hover:bg-sky-400 disabled:opacity-60"
          >
            {loading
              ? "Sending..."
              : sent
              ? "Reset link sent"
              : "Send reset link"}
          </button>
        </form>

        {sent && (
          <div className="mt-5 rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">
            Didn’t receive it? Check your spam folder, or go back and try a
            different email address.
          </div>
        )}
      </div>
    </main>
  );
}
