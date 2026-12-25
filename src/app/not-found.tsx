import Link from "next/link";

export default function NotFound() {
  return <main className="shell"><section className="content"><p className="badge">404 · Page not found</p><h1>This page could not be found.</h1><p className="muted">The page may have moved, or the address may be incorrect.</p><div className="header-actions"><Link className="btn" href="/">Go to homepage</Link><Link className="btn secondary" href="/courses">Explore courses</Link></div></section></main>;
}
