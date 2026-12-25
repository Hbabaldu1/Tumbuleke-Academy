import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return <main className="shell"><section className="content"><span className="badge">404</span><h1>Page not found</h1><p className="muted">The page may have moved, may no longer be published or may not exist.</p><div className="header-actions"><Link className="btn" href="/">Return home</Link><Link className="btn secondary" href="/learn">Explore courses</Link></div></section></main>;
}
