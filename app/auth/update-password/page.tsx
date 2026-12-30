"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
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
import { authMessage, MIN_PASSWORD, newPasswordProblems } from "@/lib/auth-messages";
import { createClient } from "@/lib/supabase/client";

export default function UpdatePasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [repeated, setRepeated] = useState("");
  const [problems, setProblems] = useState({ password: "", repeated: "" });
  const [notice, setNotice] = useState<Notice>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const found = newPasswordProblems(password, repeated);
    setProblems(found);
    setNotice(null);
    if (found.password || found.repeated) {
      focusProblem(event.currentTarget);
      return;
    }

    setBusy(true);
    const { error } = await createClient().auth.updateUser({ password });

    if (error) {
      setNotice({ text: authMessage(error) });
      setBusy(false);
      return;
    }
    setNotice({ text: "Your password is changed. Opening your dashboard...", good: true });
    setTimeout(() => router.push("/dashboard"), 1200);
  }

  return (
    <AuthLayout>
      <AuthHeading title="Choose a new password" />

      <form onSubmit={submit} noValidate className="mt-8 space-y-5">
        <Field
          label="New password"
          name="new-password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={setPassword}
          problem={problems.password}
          hint={`At least ${MIN_PASSWORD} characters.`}
        />
        <Field
          label="Repeat new password"
          name="repeat-password"
          type="password"
          autoComplete="new-password"
          value={repeated}
          onChange={setRepeated}
          problem={problems.repeated}
        />
        <AuthNotice notice={notice} />
        <button type="submit" disabled={busy} className={authButton}>
          {busy ? "Saving..." : "Save password"}
        </button>
        <p className="text-sm">
          <Link href="/auth/forgot-password" className={authLink}>
            Ask for a new link
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
