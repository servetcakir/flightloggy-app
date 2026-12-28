"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function MapPageRefresh() {
  const pathname = usePathname();

  useEffect(() => {
    const key = `flightloggy-refreshed-${pathname}`;
    const refreshed = sessionStorage.getItem(key);

    if (!refreshed) {
      sessionStorage.setItem(key, "true");
      window.location.reload();
    }
  }, [pathname]);

  return null;
}
