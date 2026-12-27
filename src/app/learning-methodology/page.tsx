import Link from "next/link";
import type { Metadata } from "next";
import { createMetadata } from "@/lib/seo";

export const metadata: Metadata = createMetadata({ title: "Learning Methodology | Tumbuleke Academy", description: "See how Tumbuleke Academy supports course discovery, structured learning activity and optional AI-assisted study.", path: "/learning-methodology" });

export default function MethodologyPage() {
  return <main className="shell"><header className="site-header"><Link className="brand" href="/"><span className="brand-mark">TA</span><span>Tumbuleke Academy</span></Link><Link className="btn" href="/learn">Explore courses</Link></header><article className="content"><h1>How learning works</h1><p>Tumbuleke Academy brings course discovery, student onboarding, enrolment and learning support into one online experience.</p><h2>1. Explore published courses</h2><p>Review course descriptions, learning levels, prerequisites and curriculum information where provided.</p><h2>2. Create your learner account</h2><p>Register with the required account details, verify your phone number and complete the onboarding steps.</p><h2>3. Learn and track activity</h2><p>Use your student dashboard to view enrolments and recorded learning activity. Activity indicators describe platform usage and should not be interpreted as proof of mastery.</p><h2>4. Use AI-assisted study support</h2><p>The AI Tutor can provide explanations and practice support. AI responses may be inaccurate and are not official academic grades or credentials.</p><Link className="btn" href="/register">Start your learning journey</Link></article></main>;
}
