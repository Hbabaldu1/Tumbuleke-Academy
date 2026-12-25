import Link from "next/link";
import type { Metadata } from "next";
import { createMetadata, safeJsonLd, siteUrl } from "@/lib/seo";

export const metadata: Metadata = createMetadata({
  title: "Tumbuleke Academy | Online Learning in Nigeria",
  description: "Explore published courses, manage your learning journey and access AI-assisted study support with Tumbuleke Academy.",
  path: "/",
});

export default function Home() {
  const structuredData = {\n    "@context": "https://schema.org",\n    "@graph": [\n      { "@type": "Organization", name: "Tumbuleke Academy", url: siteUrl("/") },\n      { "@type": "WebSite", name: "Tumbuleke Academy", url: siteUrl("/") },\n    ],\n  };\n  return <main className="shell">
    <header className="site-header">
      <Link className="brand" href="/"><span className="brand-mark">TA</span><span>Tumbuleke Academy</span></Link>
      <nav className="header-actions" aria-label="Main navigation">
        <Link href="/about">About</Link><Link href="/learn">Courses</Link><Link href="/ai-tutor">AI Tutor</Link><Link href="/faq">FAQs</Link>
        <Link className="btn secondary" href="/login">Sign in</Link><Link className="btn" href="/register">Register</Link>
      </nav>
    </header>
    <section className="hero">
      <div><span className="badge">Online learning platform</span><h1>Build skills that move you forward.</h1>
        <p>Discover published courses, manage your enrolment and learning activity, and access study support in one online learning platform.</p>
        <div className="header-actions"><Link className="btn" href="/learn">Explore courses</Link><Link className="btn secondary" href="/register">Start learning</Link></div>
      </div>
      <div className="hero-panel"><h2>Your learning journey in one place</h2><p>Create a student account, explore available courses, complete onboarding and follow your learning activity from a personal dashboard.</p><p><Link href="/learning-methodology">See how learning works</Link></p></div>
    </section>
    <section className="section"><h2>Explore the platform</h2><div className="card-grid">
      <article className="card"><h3>Published courses</h3><p>Review course descriptions, levels and available curriculum before registering.</p><Link href="/learn">Browse courses</Link></article>
      <article className="card"><h3>Student dashboard</h3><p>Access your account, enrolments and recorded learning activity after registration.</p><Link href="/register">Create an account</Link></article>
      <article className="card"><h3>AI Tutor support</h3><p>Use AI-assisted explanations and practice as a supplement to your learning materials.</p><Link href="/ai-tutor">About the AI Tutor</Link></article>
    </div></section>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(structuredData) }} />\n    <footer className="section"><nav aria-label="Footer navigation"><Link href="/about">About</Link> · <Link href="/contact">Contact</Link> · <Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms</Link></nav></footer>
  </main>;
}
