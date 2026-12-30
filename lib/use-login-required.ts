"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { currentUser } from "@/lib/supabase/current-user";

/** Sends visitors to the login page. For pages that load nothing of the person before they act. */
export function useLoginRequired() {
  const router = useRouter();

  useEffect(() => {
    currentUser(createClient())
      .then((user) => {
        // Not push, or the back button leads here and straight to the login page again.
        if (!user) router.replace("/auth");
      })
      // Without a connection the page stays, and saving says what is wrong.
      .catch(() => {});
  }, [router]);
}
