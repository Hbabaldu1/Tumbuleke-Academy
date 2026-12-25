import type { Metadata } from "next";

const fallbackOrigin = "http://localhost:3000";

export function siteUrl(path = "/") {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!configured) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("NEXT_PUBLIC_SITE_URL must be configured with the verified HTTPS production domain.");
    }
    return new URL(path.startsWith("/") ? path : "/" + path, fallbackOrigin).toString();
  }

  let origin: string;
  try {
    const parsed = new URL(configured);
    if (process.env.NODE_ENV === "production" && parsed.protocol !== "https:") {
      throw new Error("NEXT_PUBLIC_SITE_URL must use HTTPS in production.");
    }
    origin = parsed.origin;
  } catch {
    if (process.env.NODE_ENV === "production") throw new Error("NEXT_PUBLIC_SITE_URL must be a valid production URL.");
    origin = fallbackOrigin;
  }
  return new URL(path.startsWith("/") ? path : "/" + path, origin).toString();
}

export function createMetadata(input: {
  title: string;
  description: string;
  path: string;
  noIndex?: boolean;
}): Metadata {
  const canonical = siteUrl(input.path);
  return {
    title: input.title,
    description: input.description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      siteName: "Tumbuleke Academy",
      title: input.title,
      description: input.description,
      url: canonical,
      locale: "en_NG",
    },
    twitter: {
      card: "summary",
      title: input.title,
      description: input.description,
    },
    robots: input.noIndex
      ? { index: false, follow: false, googleBot: { index: false, follow: false } }
      : { index: true, follow: true, googleBot: { index: true, follow: true } },
  };
}

export function slugify(value: string) {
  return value
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function courseSlug(title: string, id: string) {
  return (slugify(title) || "course") + "-" + id;
}

export function safeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
}
