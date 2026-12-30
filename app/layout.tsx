import { Geist } from "next/font/google";
import { Navbar } from "@/components/navbar";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import { BadgeNotice } from "@/components/badge-notice";
import { AutoLogout } from "@/components/auto-logout";
import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"
import { WelcomePopup } from "@/components/welcome-popup";

export const metadata: Metadata = {
  metadataBase: new URL("https://flightloggy.com"),

  title: "FlightLoggy – Personal Aviation Logbook",

  description:
    "Track your flights, aircraft, airports, miles, and travel stats with FlightLoggy.",

  openGraph: {
    title: "FlightLoggy – Personal Aviation Logbook",
    description:
      "Track your flights, aircraft, airports, miles, and travel stats.",
    url: "https://flightloggy.com",
    siteName: "FlightLoggy",
    type: "website",
    images: [
      {
        url: "/opengraph-image.png",
        width: 1200,
        height: 630,
        alt: "FlightLoggy - Your personal aviation logbook",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "FlightLoggy – Personal Aviation Logbook",
    description:
      "Track your flights, aircraft, airports, miles, and travel stats.",
    images: ["/opengraph-image.png"],
  },

  // The name under the icon on an iPhone's home screen, and white text in the bar above the page.
  appleWebApp: {
    title: "FlightLoggy",
    statusBarStyle: "black",
  },

  verification: {
    google: "vN2iCIt8c8zTtGXaakXG9klPqlaKshQNzZ8gEPi2jLY",
  },
};

export const viewport: Viewport = {
  themeColor: "#020617",
};

const geistSans = Geist({
  variable: "--font-geist-sans",
  display: "swap",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.className} app-gradient min-h-screen antialiased text-slate-100`}
      >
        <div className="relative min-h-screen">
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -left-32 top-0 h-96 w-96 rounded-full bg-sky-500/10 blur-3xl" />
            <div className="absolute -right-32 top-1/3 h-96 w-96 rounded-full bg-blue-600/10 blur-3xl" />
            <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-cyan-400/5 blur-3xl" />
          </div>

          <div className="relative z-10 flex min-h-screen flex-col">
            <AutoLogout />
            <Navbar />
            <WelcomePopup />
            {children}
            <BadgeNotice />
          </div>
          <Analytics />
          <SpeedInsights />
        </div>
      </body>
    </html>
  );
}
