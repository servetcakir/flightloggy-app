import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/dashboard",
        "/add-flight",
        "/flights",
        "/profile",
        "/stats", "/timeline",
        "/map",
      ],
    },
    sitemap: "https://flightloggy.com/sitemap.xml",
  };
}
