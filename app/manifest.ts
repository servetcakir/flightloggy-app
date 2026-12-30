import type { MetadataRoute } from "next";

/** Lets a phone or computer install the site and open it in a window of its own. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "FlightLoggy",
    short_name: "FlightLoggy",
    description: "Track your flights, aircraft, airports, miles, and travel stats.",
    // Sends anyone who is not logged in to the login page.
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    background_color: "#020617",
    theme_color: "#020617",
    categories: ["travel"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      // With more room around the plane, because Android cuts icons to its own shape.
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Add flight", url: "/add-flight" },
      { name: "My Flights", url: "/flights" },
    ],
  };
}
