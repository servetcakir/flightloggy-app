"use client";

import Link from "next/link";
import { useState } from "react";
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
import { authMessage, emailProblem } from "@/lib/auth-messages";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [problem, setProblem] = useState("");
  const [notice, setNotice] = useState<Notice>(null);
  const [state, setState] = useState<"ready" | "sending" | "sent">("ready");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const found = emailProblem(email);
    setProblem(found);
    setNotice(null);
    if (found) {
      focusProblem(event.currentTarget);
      return;
    }

    setState("sending");
    const { error } = await createClient().auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/update-password`,
    });

    if (error) {
      setNotice({ text: authMessage(error) });
      setState("ready");
      return;
    }
    // The same for every address, so nobody can find out who has an account.
    setNotice({
      text: "If there is an account with this email, a link is on its way. Check your spam folder if you do not see it.",
      good: true,
    });
    setState("sent");
  }

  return (
    <AuthLayout>
      <AuthHeading title="Reset your password">Enter your email and we will send you a link to choose a new one.</AuthHeading>

      <form onSubmit={submit} noValidate className="mt-8 space-y-5">
        <Field
          label="Email"
          name="email"
          autoComplete="username"
          value={email}
          onChange={setEmail}
          problem={problem}
          disabled={state === "sent"}
        />
        <AuthNotice notice={notice} />
        {state === "sent" ? (
          <button type="button" onClick={() => setState("ready")} className={`text-sm ${authLink}`}>
            Use another email
          </button>
        ) : (
          <button type="submit" disabled={state === "sending"} className={authButton}>
            {state === "sending" ? "Sending..." : "Send link"}
          </button>
        )}
        <p className="text-sm">
          <Link href="/auth" className={authLink}>
            Back to log in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
