import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/admin", "/dashboard", "/profile", "/onboarding", "/tutor", "/api", "/login", "/register", "/forgot-password", "/reset-password", "/verify-phone", "/courses"] },
    ],
    sitemap: siteUrl("/sitemap.xml"),
    host: new URL(siteUrl("/")).origin,
  };
}
