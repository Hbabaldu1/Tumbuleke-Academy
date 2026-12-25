import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/about", "/courses", "/faq", "/contact", "/privacy", "/terms", "/learning-methodology", "/ai-tutor"],
      disallow: [
        "/admin",
        "/dashboard",
        "/profile",
        "/onboarding",
        "/tutor",
        "/api",
        "/login",
        "/register",
        "/reset-password",
        "/forgot-password",
        "/verify-phone",
      ],
    },
    sitemap: new URL("/sitemap.xml", siteUrl).toString(),
    host: siteUrl.origin,
  };
}
