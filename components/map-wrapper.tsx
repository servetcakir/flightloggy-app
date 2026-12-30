"use client";

import dynamic from "next/dynamic";
import type { ComponentProps } from "react";

const RouteMap = dynamic(
  () => import("@/components/route-map").then((mod) => mod.RouteMap),
  {
    ssr: false,
  }
);

export function MapWrapper(props: ComponentProps<typeof RouteMap>) {
  return <RouteMap {...props} />;
}
