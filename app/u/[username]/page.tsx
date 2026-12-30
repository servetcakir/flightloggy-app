import type { Metadata } from "next";
import { PublicProfileView } from "@/components/public-profile";
import { decodeParam } from "@/lib/places";

// The same for every address, so a link preview does not tell which profiles exist.
export const metadata: Metadata = {
  title: "Flight profile | FlightLoggy",
  robots: { index: false, follow: false },
};

export default async function PublicProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;

  return <PublicProfileView username={decodeParam(username).trim()} />;
}
