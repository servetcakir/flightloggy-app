import { createClient } from "@/lib/supabase/server";
import { type EmailOtpType } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { type NextRequest } from "next/server";

/** Keeps the redirect on this site, whatever the link's `next` value says. */
function safePath(next: string | null, origin: string) {
  if (!next || !URL.canParse(next, origin)) return "/";

  const url = new URL(next, origin);
  if (url.origin !== origin) return "/";

  // Collapse leading slashes: "//host" would leave the site.
  return url.pathname.replace(/^\/+/, "/") + url.search;
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const token_hash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;

  if (token_hash && type) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash });

    if (!error) {
      redirect(safePath(searchParams.get("next"), origin));
    }

    redirect(`/auth/error?error=${encodeURIComponent(error.message)}`);
  }

  redirect(`/auth/error?error=${encodeURIComponent("No token hash or type")}`);
}
