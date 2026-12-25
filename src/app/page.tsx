import Link from "next/link";
import { absoluteUrl, safeJsonLd, siteName, siteDescription } from "@/lib/seo";

export default function Home() {
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: siteName,
      url: absoluteUrl("/"),
      description: siteDescription,
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: siteName,
      url: absoluteUrl("/"),
      inLanguage: "en-NG",
    },
  ];
  return <main className="shell"><header className="site-header"><Link className="brand" href="/"><span className="brand-mark">TA</span><span>Tumbuleke Academy</span></Link><nav className="header-actions" aria-label="Main navigation"><Link href="/about">About</Link><Link href="/courses">Courses</Link><Link href="/faq">FAQs</Link><Link href="/learning-methodology">How it works</Link><Link href="/ai-tutor">AI Tutor</Link><Link className="btn secondary" href="/login">Sign in</Link><Link className="btn" href="/register">Register</Link></nav></header><section className="hero"><div><span className="badge">Online learning platform</span><h1>Build skills that move you forward.</h1><p>Discover learning opportunities, explore practical courses and manage your learning journey with Tumbuleke Academy.</p><div className="header-actions"><Link className="btn" href="/courses">Explore courses</Link><Link className="btn secondary" href="/register">Create an account</Link></div></div><div className="hero-panel"><h2>Learning in one place</h2><p>Explore published courses, enrol when registration is open, follow your learning progress and access the AI Tutor through your learner account.</p><div className="section"><h3>How it works</h3><ol><li>Explore the public course catalogue.</li><li>Create an account and complete registration.</li><li>Enrol in an available course.</li><li>Continue learning from your private dashboard.</li></ol></div></div></section><section className="content"><div className="card-grid"><article className="card"><h2>Explore courses</h2><p>Review course descriptions, levels and available enrolment information before you register.</p><Link href="/courses">Browse courses</Link></article><article className="card"><h2>Learn at your pace</h2><p>Use your learner account to manage enrolments and follow your learning journey.</p><Link href="/about">About the Academy</Link></article><article className="card"><h2>AI learning support</h2><p>Eligible signed-in learners can access the AI Tutor as an additional study-support tool.</p><Link href="/login">Sign in to continue</Link></article></div></section><footer className="content"><nav aria-label="Footer navigation"><Link href="/about">About</Link> · <Link href="/courses">Courses</Link> · <Link href="/faq">FAQ</Link> · <Link href="/learning-methodology">How learning works</Link> · <Link href="/ai-tutor">AI Tutor</Link> · <Link href="/contact">Contact</Link> · <Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms</Link></nav></footer><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(structuredData) }}/></main>;
}
