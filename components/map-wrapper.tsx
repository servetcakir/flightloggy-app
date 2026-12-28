"use client";

import dynamic from "next/dynamic";

const RouteMap = dynamic(
  () => import("@/components/route-map").then((mod) => mod.RouteMap),
  {
    ssr: false,
  }
);

export function MapWrapper({ compact = false }: { compact?: boolean }) {
  return <RouteMap compact={compact} />;
}
