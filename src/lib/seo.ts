import type { Metadata } from "next";

const fallbackOrigin = "http://localhost:3000";

export function siteUrl(path = "/") {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  let origin = fallbackOrigin;
  if (configured) {
    try {
      const parsed = new URL(configured);
      if (parsed.protocol === "https:" || process.env.NODE_ENV !== "production") origin = parsed.origin;
    } catch {
      // Invalid owner configuration must not create malformed canonical URLs.
    }
  }
  return new URL(path.startsWith("/") ? path : `/${path}`, origin).toString();
}

export function absoluteUrl(path: string) {
  return siteUrl(path);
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
  return `${slugify(title) || "course"}-${id}`;
}

export function safeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
}
