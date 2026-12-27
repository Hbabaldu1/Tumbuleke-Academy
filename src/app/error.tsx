"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // The digest is safe to use for support correlation; do not log user data.
    if (process.env.NODE_ENV === "development") console.error(error);
  }, [error]);

  return <main className="shell"><section className="content"><span className="badge">Unexpected error</span><h1>We could not load this page</h1><p className="muted">Please try again. If the problem continues, contact the Academy administrator.</p><div className="header-actions"><button className="btn" onClick={() => reset()}>Try again</button><Link className="btn secondary" href="/">Return home</Link></div></section></main>;
}
