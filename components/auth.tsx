"use client";

import dynamic from "next/dynamic";
import { useId, useState, type ReactNode } from "react";

// After the form, which should not wait for a picture.
const AuthScene = dynamic(() => import("@/components/auth-scene").then((module) => module.AuthScene), { ssr: false });

/** The frame of every sign-in page: what to do on the left, a sample flight beside or below it. */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="page-container grid flex-1 grid-cols-1 items-start gap-x-20 gap-y-20 sm:pt-16 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
      <div className="w-full max-w-md">{children}</div>
      <div className="min-w-0 max-w-xl lg:max-w-none">
        <AuthScene />
      </div>
    </main>
  );
}

export function AuthHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <>
      <h1 className="text-balance text-3xl font-bold tracking-tight text-white sm:text-4xl">{title}</h1>
      {children && <p className="mt-3 leading-relaxed text-slate-300">{children}</p>}
    </>
  );
}

type FieldProps = {
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  problem?: string;
  hint?: string;
  autoComplete: string;
  type?: "email" | "password";
  disabled?: boolean;
};

/** A labeled input that says below it what is wrong. A password can be shown while typing. */
export function Field({ label, name, value, onChange, problem, hint, autoComplete, type = "email", disabled }: FieldProps) {
  const id = useId();
  const [shown, setShown] = useState(false);
  const secret = type === "password";
  const note = problem || hint;

  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-sky-200">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          name={name}
          type={secret && shown ? "text" : type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete={autoComplete}
          autoCapitalize="none"
          spellCheck={false}
          disabled={disabled}
          aria-invalid={problem ? true : undefined}
          aria-describedby={note ? `${id}-note` : undefined}
          className={`w-full rounded-xl border bg-white/5 px-4 py-3 text-base text-white outline-none transition focus:border-sky-400 focus:ring-1 focus:ring-sky-400 disabled:opacity-60 ${
            secret ? "pr-16" : ""
          } ${problem ? "border-red-400/70" : "border-white/15"}`}
        />
        {secret && (
          <button
            type="button"
            onClick={() => setShown(!shown)}
            aria-label={`${shown ? "Hide" : "Show"} ${label.toLowerCase()}`}
            className="absolute inset-y-1 right-1 rounded-lg px-3 text-sm font-medium text-slate-300 hover:text-white"
          >
            {shown ? "Hide" : "Show"}
          </button>
        )}
      </div>
      {note && (
        <p id={`${id}-note`} className={`mt-2 text-sm ${problem ? "text-red-300" : "text-slate-400"}`}>
          {note}
        </p>
      )}
    </div>
  );
}

export type Notice = { text: string; good?: boolean } | null;

export function AuthNotice({ notice }: { notice: Notice }) {
  // Always on the page, so a screen reader notices when its text changes.
  return (
    <div role="status">
      {notice && (
        <p
          className={`rounded-xl border px-4 py-3 text-sm leading-relaxed ${
            notice.good
              ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-200"
              : "border-red-400/30 bg-red-500/10 text-red-200"
          }`}
        >
          {notice.text}
        </p>
      )}
    </div>
  );
}

export const authButton =
  "block w-full rounded-xl bg-sky-500 px-4 py-3.5 text-center font-semibold text-slate-950 transition hover:bg-sky-400 disabled:opacity-60";
export const authLink = "font-medium text-sky-300 hover:text-sky-200";

/** Moves to the first field with a problem, once the page shows it. */
export function focusProblem(form: HTMLFormElement) {
  requestAnimationFrame(() => form.querySelector<HTMLElement>("[aria-invalid]")?.focus());
}
