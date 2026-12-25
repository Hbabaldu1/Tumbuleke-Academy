import type { Metadata } from "next";
import { siteUrl } from "@/lib/seo";

import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl("/")),
  title: {
    default: "Tumbuleke Academy | Online Learning and Digital Skills",
    template: "%s | Tumbuleke Academy",
  },
  description: "Discover online learning opportunities, explore published courses and build your learning journey with Tumbuleke Academy.",
  applicationName: "Tumbuleke Academy",
  alternates: { canonical: siteUrl("/") },
  openGraph: {
    type: "website",
    siteName: "Tumbuleke Academy",
    title: "Tumbuleke Academy | Online Learning and Digital Skills",
    description: "Discover online learning opportunities and build your learning journey with Tumbuleke Academy.",
    url: siteUrl("/"),
    locale: "en_NG",
  },
  twitter: {
    card: "summary",
    title: "Tumbuleke Academy | Online Learning and Digital Skills",
    description: "Discover online learning opportunities and build your learning journey with Tumbuleke Academy.",
  },
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en-NG"><body>{children}</body></html>;
}
