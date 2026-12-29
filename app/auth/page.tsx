"use client";

import { Suspense, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

function AuthContent() {
  const supabase = createClient();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    if (mode === "signup") {
      if (password.length < 6) {
        setMessage("Password must be at least 6 characters.");
        setLoading(false);
        return;
      }

      if (password !== confirmPassword) {
        setMessage("Passwords do not match.");
        setLoading(false);
        return;
      }

      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth?confirmed=true`,
        },
      });

      if (error) {
        setMessage(error.message);
      } else {
        setMode("login");
        setMessage(
          "Account created. Please check your email to confirm your account, then log in."
        );
        setPassword("");
        setConfirmPassword("");
      }

      setLoading(false);
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setMessage(error.message);
      setLoading(false);
      return;
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setLoading(false);
      return;
    }

    const { data: deletedAccount } = await supabase
      .from("deleted_accounts")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (deletedAccount) {
      await supabase.auth.signOut();
      setMessage(
        "This account has been deactivated. If you believe this is an error, please contact FlightLoggy Support."
      );
      setLoading(false);
      return;
    }

    window.location.href = "/dashboard";
  }

  useEffect(() => {
    if (searchParams.get("confirmed") === "true") {
      setMode("login");
      setMessage("Email confirmed successfully. You can now log in.");
    }
  }, [searchParams]);

  return (
    <main className="page-container relative z-10 flex min-h-screen items-center justify-center">
      <div className="glass-card relative z-50 w-full max-w-md p-8">
        <h1 className="mb-2 text-3xl font-bold text-white">
          {mode === "login" ? "Log in" : "Create account"}
        </h1>

        <p className="mb-6 text-sm text-slate-400">
          {mode === "login"
            ? "Log in to view your personal flight log."
            : "Create an account to start tracking your flights."}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm text-sky-200">Email</label>
            <input
              type="email"
              required
              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-sky-400"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-sky-200">Password</label>
            <input
              type="password"
              required
              minLength={6}
              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-sky-400"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {mode === "signup" && (
            <div className="space-y-2">
              <label
                htmlFor="confirmPassword"
                className="text-sm font-medium text-sky-200/80"
              >
                Confirm Password
              </label>

              <input
                id="confirmPassword"
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-sky-400"
              />
            </div>
          )}

          {message && (
            <p
              className={`rounded-xl border p-3 text-sm ${
                message.toLowerCase().includes("confirmed") ||
                message.toLowerCase().includes("created") ||
                message.toLowerCase().includes("sent")
                  ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-300"
                  : "border-red-400/30 bg-red-500/10 text-red-300"
              }`}
            >
              {message}
            </p>
          )}

          {mode === "signup" && (
            <p className="text-sm text-slate-400">
              By signing up, you agree to the{" "}
              <Link href="/terms" target="_blank" className="text-sky-300 underline underline-offset-2 hover:text-sky-200">
                Terms of Service
              </Link>{" "}
              and confirm that you have read the{" "}
              <Link href="/privacy" target="_blank" className="text-sky-300 underline underline-offset-2 hover:text-sky-200">
                Privacy Policy
              </Link>
              .
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-sky-500 px-4 py-3 font-semibold text-slate-950 hover:bg-sky-400 disabled:opacity-60"
          >
            {loading ? "Working..." : mode === "login" ? "Log in" : "Sign up"}
          </button>
        </form>

        <div className="mt-5 flex flex-col items-center gap-2">
          {mode === "login" && (
            <Link
              href="/auth/forgot-password"
              className="text-sm font-medium text-sky-300 transition hover:text-sky-200"
            >
              Forgot password?
            </Link>
          )}

          <button
            type="button"
            onClick={() => {
              setMessage("");
              setConfirmPassword("");
              setMode(mode === "login" ? "signup" : "login");
            }}
            className="text-sm font-medium text-sky-300 transition hover:text-sky-200"
          >
            {mode === "login"
              ? "Need an account? Create one"
              : "Already have an account? Log in"}
          </button>
        </div>
      </div>
    </main>
  );
}

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <main className="page-container relative z-10 flex min-h-screen items-center justify-center">
          <div className="glass-card w-full max-w-md p-8">
            <p className="text-sm text-slate-300">Loading...</p>
          </div>
        </main>
      }
    >
      <AuthContent />
    </Suspense>
  );
}
