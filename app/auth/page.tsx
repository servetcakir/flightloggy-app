"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import {
  authButton,
  AuthHeading,
  AuthLayout,
  authLink,
  AuthNotice,
  Field,
  focusProblem,
  type Notice,
} from "@/components/auth";
import { authMessage, emailProblem, MIN_PASSWORD, newPasswordProblems } from "@/lib/auth-messages";
import { createClient } from "@/lib/supabase/client";

const modes = [
  { signup: false, label: "Log in", href: "/auth" },
  { signup: true, label: "Create account", href: "/auth?mode=signup" },
];
const noProblems = { email: "", password: "", repeated: "" };

function AuthForm() {
  const searchParams = useSearchParams();
  const signup = searchParams.get("mode") === "signup";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeated, setRepeated] = useState("");
  const [problems, setProblems] = useState(noProblems);
  const [notice, setNotice] = useState<Notice>(
    searchParams.get("confirmed") === "true" ? { text: "Your email is confirmed. You can log in now.", good: true } : null
  );
  const [loading, setLoading] = useState(false);

  /** Changes only the address, so what was typed stays. */
  function changeMode(href: string) {
    window.history.replaceState(null, "", href);
    setProblems(noProblems);
    setNotice(null);
  }

  async function createAccount() {
    const { error } = await createClient().auth.signUp({
      email: email.trim(),
      password,
      options: { emailRedirectTo: `${window.location.origin}/auth?confirmed=true` },
    });

    if (error) {
      setNotice({ text: authMessage(error) });
      return;
    }

    changeMode("/auth");
    setPassword("");
    setRepeated("");
    setNotice({ text: `Almost done. Open the link we sent to ${email.trim()}, then log in here.`, good: true });
  }

  /** Returns true when the dashboard is about to open. */
  async function logIn() {
    const supabase = createClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });

    if (error) {
      setNotice({ text: authMessage(error) });
      return false;
    }

    const { data: deletedAccount } = await supabase
      .from("deleted_accounts")
      .select("user_id")
      .eq("user_id", data.user.id)
      .maybeSingle();

    if (deletedAccount) {
      await supabase.auth.signOut();
      setNotice({
        text: "This account has been deactivated. If you believe this is an error, please contact FlightLoggy Support.",
      });
      return false;
    }

    window.location.href = "/dashboard";
    return true;
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const found = {
      email: emailProblem(email),
      ...(signup
        ? newPasswordProblems(password, repeated)
        : { password: password ? "" : "Enter your password.", repeated: "" }),
    };
    setProblems(found);
    setNotice(null);

    if (found.email || found.password || found.repeated) {
      focusProblem(event.currentTarget);
      return;
    }

    setLoading(true);
    let leaving = false;
    try {
      if (signup) await createAccount();
      else leaving = await logIn();
    } catch {
      setNotice({ text: "Something went wrong. Try again." });
    }
    // Stays busy while the dashboard opens, or a second click would log in again.
    if (!leaving) setLoading(false);
  }

  return (
    <>
      <AuthHeading title={signup ? "Start your logbook" : "Welcome back"}>
        {signup ? "It is free, and your flights are private until you share them." : "Your flights are where you left them."}
      </AuthHeading>

      <nav aria-label="Log in or create an account" className="mt-8 flex gap-6 border-b border-white/15">
        {modes.map((mode) => (
          <a
            key={mode.label}
            href={mode.href}
            aria-current={mode.signup === signup ? "page" : undefined}
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey) return;
              event.preventDefault();
              if (mode.signup !== signup) changeMode(mode.href);
            }}
            className={`-mb-px border-b-2 pb-3 font-semibold transition ${
              mode.signup === signup ? "border-sky-400 text-white" : "border-transparent text-slate-400 hover:text-white"
            }`}
          >
            {mode.label}
          </a>
        ))}
      </nav>

      <form onSubmit={submit} noValidate className="mt-8 space-y-5">
        <Field
          label="Email"
          name="email"
          autoComplete="username"
          value={email}
          onChange={setEmail}
          problem={problems.email}
        />
        <Field
          // A new input per mode, so a password manager offers the right thing.
          key={signup ? "new" : "current"}
          label="Password"
          name={signup ? "new-password" : "password"}
          type="password"
          autoComplete={signup ? "new-password" : "current-password"}
          value={password}
          onChange={setPassword}
          problem={problems.password}
          hint={signup ? `At least ${MIN_PASSWORD} characters.` : undefined}
        />
        {signup && (
          <Field
            label="Repeat password"
            name="repeat-password"
            type="password"
            autoComplete="new-password"
            value={repeated}
            onChange={setRepeated}
            problem={problems.repeated}
          />
        )}

        <AuthNotice notice={notice} />

        <button type="submit" disabled={loading} className={authButton}>
          {loading ? (signup ? "Creating account..." : "Logging in...") : signup ? "Create account" : "Log in"}
        </button>

        {signup ? (
          <p className="text-sm leading-relaxed text-slate-400">
            By signing up, you agree to the{" "}
            <Link href="/terms" target="_blank" className={`${authLink} underline underline-offset-2`}>
              Terms of Service
            </Link>{" "}
            and confirm that you have read the{" "}
            <Link href="/privacy" target="_blank" className={`${authLink} underline underline-offset-2`}>
              Privacy Policy
            </Link>
            .
          </p>
        ) : (
          <p className="text-sm">
            <Link href="/auth/forgot-password" className={authLink}>
              Forgot your password?
            </Link>
          </p>
        )}
      </form>
    </>
  );
}

export default function AuthPage() {
  return (
    <AuthLayout>
      <Suspense fallback={<div className="min-h-[34rem]" />}>
        <AuthForm />
      </Suspense>
    </AuthLayout>
  );
}
