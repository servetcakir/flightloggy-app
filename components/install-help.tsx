"use client";

import { useEffect, useState } from "react";
import { AccountSection } from "@/components/account-section";

/** How to put FlightLoggy on a phone. Left out when it was opened from there. */
export function InstallHelp() {
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    setInstalled(window.matchMedia("(display-mode: standalone)").matches);
  }, []);

  if (installed) return null;

  return (
    <AccountSection
      id="install"
      title="On your phone"
      intro="Give FlightLoggy its own icon. It then opens without the browser around it. You log in there once more, and it needs a connection."
    >
      <dl className="space-y-6 text-sm">
        <div>
          <dt className="font-medium text-sky-200">iPhone or iPad</dt>
          <dd className="mt-1 text-slate-300">Open flightloggy.com in Safari, tap Share, then Add to Home Screen.</dd>
        </div>
        <div>
          <dt className="font-medium text-sky-200">Android</dt>
          <dd className="mt-1 text-slate-300">
            Open flightloggy.com in Chrome, tap the menu, then Add to Home screen or Install app.
          </dd>
        </div>
      </dl>
    </AccountSection>
  );
}
