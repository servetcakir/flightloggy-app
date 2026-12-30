"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LogOut } from "lucide-react";
import {
  AccountSection,
  ActionMessage,
  dangerButton,
  quietButton,
  strongButton,
  textInput,
  type Message,
} from "@/components/account-section";
import { InstallHelp } from "@/components/install-help";
import { PublicProfileSettings } from "@/components/public-profile-settings";
import { authMessage } from "@/lib/auth-messages";
import { PHOTO_TYPES, removePhoto, savePhoto } from "@/lib/avatar";
import { initialsOf } from "@/lib/initials";
import { createClient } from "@/lib/supabase/client";
import { currentUser } from "@/lib/supabase/current-user";

type Account = { email: string; name: string; photo: string };

const reasonOf = (problem: unknown) =>
  problem instanceof Error ? problem.message : "Something went wrong. Try again.";

function ProfileForm({ account, onChange }: { account: Account; onChange: (account: Account) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(account.name);
  const [busy, setBusy] = useState<"photo" | "name" | null>(null);
  const [photoMessage, setPhotoMessage] = useState<Message>(null);
  const [nameMessage, setNameMessage] = useState<Message>(null);

  async function changePhoto(change: () => Promise<string>, done: string) {
    setBusy("photo");
    setPhotoMessage(null);
    try {
      onChange({ ...account, photo: await change() });
      setPhotoMessage({ text: done });
    } catch (problem) {
      setPhotoMessage({ text: reasonOf(problem), bad: true });
    } finally {
      setBusy(null);
    }
  }

  async function saveName(event: React.FormEvent) {
    event.preventDefault();
    setBusy("name");
    setNameMessage(null);

    const next = name.trim();
    const { error } = await createClient().auth.updateUser({ data: { display_name: next } });

    setBusy(null);
    if (error) {
      setNameMessage({ text: authMessage(error), bad: true });
      return;
    }
    setName(next);
    onChange({ ...account, name: next });
    setNameMessage({ text: "Name saved." });
  }

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-5">
          <span className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-sky-950 text-2xl font-bold text-sky-300 ring-1 ring-sky-300/30">
            {account.photo ? (
              <img src={account.photo} alt="Your profile photo" className="h-full w-full object-cover" />
            ) : (
              initialsOf(account.name || account.email)
            )}
          </span>
          <div className="flex flex-wrap gap-3">
            <input
              ref={fileRef}
              type="file"
              aria-label="Profile photo"
              accept={PHOTO_TYPES.join(",")}
              onChange={(event) => {
                const file = event.target.files?.[0];
                // Lets the person choose the same file again.
                event.target.value = "";
                if (file) changePhoto(() => savePhoto(file), "Photo saved.");
              }}
              className="hidden"
            />
            <button type="button" disabled={busy !== null} onClick={() => fileRef.current?.click()} className={quietButton}>
              {busy === "photo" ? "Working..." : account.photo ? "Change photo" : "Add a photo"}
            </button>
            {account.photo && (
              <button
                type="button"
                disabled={busy !== null}
                onClick={() => changePhoto(() => removePhoto().then(() => ""), "Photo removed.")}
                className={quietButton}
              >
                Remove
              </button>
            )}
          </div>
        </div>
        <ActionMessage message={photoMessage} />
      </div>

      <form onSubmit={saveName}>
        <label htmlFor="display-name" className="mb-2 block text-sm font-medium text-sky-200">
          Display name
        </label>
        <div className="flex gap-3">
          <input
            id="display-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={80}
            autoComplete="name"
            className={textInput}
          />
          <button type="submit" disabled={busy !== null || name.trim() === account.name} className={strongButton}>
            {busy === "name" ? "Saving..." : "Save"}
          </button>
        </div>
        <ActionMessage message={nameMessage} />
      </form>
    </div>
  );
}

function SignIn({ email }: { email: string }) {
  const router = useRouter();
  const [state, setState] = useState<"ready" | "sending" | "sent">("ready");
  const [message, setMessage] = useState<Message>(null);

  async function sendLink() {
    setState("sending");
    setMessage(null);

    const { error } = await createClient().auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/update-password`,
    });

    setState(error ? "ready" : "sent");
    setMessage(
      error ? { text: authMessage(error), bad: true } : { text: "The link is on its way. Check your spam folder if you do not see it." }
    );
  }

  async function logOut() {
    await createClient().auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <dl className="space-y-8">
      <div>
        <dt className="text-sm font-medium text-sky-200">Email</dt>
        <dd className="mt-1 break-words text-white">{email}</dd>
      </div>
      <div>
        <dt className="text-sm font-medium text-sky-200">Password</dt>
        <dd className="mt-1">
          <p className="mb-3 text-sm text-slate-400">We email you a link to choose a new one.</p>
          <button type="button" onClick={sendLink} disabled={state !== "ready"} className={quietButton}>
            {state === "sending" ? "Sending..." : state === "sent" ? "Link sent" : "Email me a link"}
          </button>
          <ActionMessage message={message} />
        </dd>
      </div>
      <div>
        <dt className="text-sm font-medium text-sky-200">Session</dt>
        <dd className="mt-1">
          <p className="mb-3 text-sm text-slate-400">
            This logs you out on every device. Without activity, this browser logs you out after 30 minutes.
          </p>
          <button type="button" onClick={logOut} className={quietButton}>
            <LogOut className="h-4 w-4" />
            Log out
          </button>
        </dd>
      </div>
    </dl>
  );
}

function DeleteAccount() {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState<Message>(null);

  async function deleteAccount(event: React.FormEvent) {
    event.preventDefault();
    if (typed !== "DELETE") return;

    setDeleting(true);
    setMessage(null);

    try {
      const supabase = createClient();
      const user = await currentUser(supabase);
      if (!user) throw new Error("You must be logged in to delete your account.");

      // Photo first: once the account is gone, nobody is allowed to remove it.
      const photos = supabase.storage.from("avatars");
      const { data, error: listError } = await photos.list(user.id);
      if (listError) throw listError;
      if (data.length > 0) {
        const { error } = await photos.remove(data.map((photo) => `${user.id}/${photo.name}`));
        if (error) throw error;
      }

      // Deletes the flights and the sign-in together. See supabase/delete-account.sql.
      const { error } = await supabase.rpc("delete_own_account");
      if (error) throw new Error(error.message);

      // The account no longer exists, so only this browser's session is left to clear.
      await supabase.auth.signOut({ scope: "local" });
      window.location.href = "/?accountDeleted=true";
    } catch (problem) {
      setMessage({ text: reasonOf(problem), bad: true });
      setDeleting(false);
    }
  }

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className={dangerButton}>
        Delete my account
      </button>
    );
  }

  return (
    <form onSubmit={deleteAccount}>
      <label htmlFor="confirm-delete" className="mb-2 block text-sm font-medium text-red-200">
        Type DELETE to confirm. This cannot be undone.
      </label>
      <input
        id="confirm-delete"
        autoFocus
        value={typed}
        onChange={(event) => setTyped(event.target.value)}
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        className={textInput}
      />
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="submit" disabled={typed !== "DELETE" || deleting} className={dangerButton}>
          {deleting ? "Deleting..." : "Delete everything"}
        </button>
        <button
          type="button"
          disabled={deleting}
          onClick={() => {
            setOpen(false);
            setTyped("");
            setMessage(null);
          }}
          className={quietButton}
        >
          Keep my account
        </button>
      </div>
      <ActionMessage message={message} />
    </form>
  );
}

export default function AccountPage() {
  const router = useRouter();
  const [account, setAccount] = useState<Account | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    currentUser(createClient())
      .then((user) => {
        if (!user) {
          router.replace("/auth");
          return;
        }
        setAccount({
          email: user.email ?? "",
          name: user.user_metadata?.display_name ?? "",
          photo: user.user_metadata?.avatar_url ?? "",
        });
      })
      .catch((problem) => setError(reasonOf(problem)));
  }, [router]);

  const loaded = account !== null;
  useEffect(() => {
    // The sections were not there yet when the browser looked for the one in the address.
    if (loaded && window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }, [loaded]);

  return (
    <main className="page-container text-white">
      <Link href="/profile" className="text-sm font-semibold text-sky-300 hover:text-sky-200">
        Back to profile
      </Link>
      <h1 className="mb-10 mt-4 text-3xl font-bold">Account Center</h1>

      {error ? (
        <p className="rounded-xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-300">{error}</p>
      ) : !account ? (
        <p>Loading your account...</p>
      ) : (
        <>
          <AccountSection id="you" title="You" intro="Your name and photo on your passport.">
            <ProfileForm account={account} onChange={setAccount} />
          </AccountSection>

          <PublicProfileSettings />

          <AccountSection id="sign-in" title="Sign-in" intro="How you get into FlightLoggy.">
            <SignIn email={account.email} />
          </AccountSection>

          <InstallHelp />

          <AccountSection
            id="delete"
            title="Delete account"
            intro={
              <>
                Deletes your flights and notes, your public profile, your photo and your sign-in for good. To keep a copy,{" "}
                <Link href="/flights" className="font-medium text-sky-300 hover:text-sky-200">
                  export your flights
                </Link>{" "}
                first.
              </>
            }
          >
            <DeleteAccount />
          </AccountSection>
        </>
      )}
    </main>
  );
}
