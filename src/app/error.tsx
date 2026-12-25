"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main className="shell"><section className="content" role="alert"><h1>Something went wrong</h1><p className="muted">The page could not be completed. Please try again.</p><button className="btn" onClick={() => reset()}>Try again</button></section></main>;
}
