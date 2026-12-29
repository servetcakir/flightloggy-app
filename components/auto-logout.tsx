"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { createActivityClock } from "@/lib/inactivity";
import { createClient } from "@/lib/supabase/client";

const CHECK_EVERY = 30 * 1000;
const RECORD_EVERY = 5 * 1000;

const activityEvents = [
  "mousemove",
  "mousedown",
  "keydown",
  "scroll",
  "touchstart",
  "click",
];

function getStorage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** Signs this browser out after 30 minutes without activity in any tab. */
export function AutoLogout() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const publicPages = ["/", "/auth", "/auth/update-password"];

    if (publicPages.includes(pathname)) return;

    const supabase = createClient();
    const clock = createActivityClock(getStorage());
    let recordedAt = Date.now();
    let checking = false;

    async function logoutIfExpired() {
      if (checking || !clock.isExpired()) return;

      checking = true;
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        // Pages such as the privacy policy are open to visitors too.
        if (!session) return;

        // "local" leaves the person's other devices signed in.
        await supabase.auth.signOut({ scope: "local" });
        router.push("/auth");
        router.refresh();
      } finally {
        checking = false;
      }
    }

    function handleActivity() {
      // After sleep, the first mouse move must not count as staying active.
      if (clock.isExpired()) {
        logoutIfExpired();
        return;
      }

      if (Date.now() - recordedAt < RECORD_EVERY) return;

      recordedAt = Date.now();
      clock.record();
    }

    clock.record();

    const interval = setInterval(logoutIfExpired, CHECK_EVERY);
    document.addEventListener("visibilitychange", logoutIfExpired);
    activityEvents.forEach((event) => {
      window.addEventListener(event, handleActivity, { passive: true });
    });

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", logoutIfExpired);
      activityEvents.forEach((event) => {
        window.removeEventListener(event, handleActivity);
      });
    };
  }, [pathname, router]);

  return null;
}
