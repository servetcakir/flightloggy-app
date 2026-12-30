import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/account",
        "/dashboard",
        "/add-flight",
        "/flights",
        "/profile",
        "/stats",
        "/timeline",
        "/recap",
        "/map",
      ],
    },
    sitemap: "https://flightloggy.com/sitemap.xml",
  };
}
