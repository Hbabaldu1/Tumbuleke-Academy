import Link from "next/link";
import { pageMetadata, siteName } from "@/lib/seo";

export const metadata = pageMetadata("Frequently asked questions", "Answers about discovering courses, registration, enrolment and learning on Tumbuleke Academy.", "/faq");

export default function FAQPage() {
  return <main className="shell"><header className="site-header"><Link className="brand" href="/">{siteName}</Link><Link href="/courses">Courses</Link></header><article className="content"><h1>Frequently asked questions</h1><section className="section"><h2>How do I find a course?</h2><p>Visit the public course catalogue to view courses currently published by the Academy.</p></section><section className="section"><h2>How do I enrol?</h2><p>Create an account or sign in, then use the enrolment option on a course that is open for enrolment.</p></section><section className="section"><h2>Can I track my learning?</h2><p>Registered learners can use their private dashboard to view their learning information and enrolled courses.</p></section><section className="section"><h2>What is the AI Tutor?</h2><p>The AI Tutor is an authenticated learning-support feature. It is not a substitute for an instructor or professional advice.</p></section><section className="section"><h2>How can I get help?</h2><p>Use the contact page to reach the Academy.</p><Link href="/contact">Contact Tumbuleke Academy</Link></section></article></main>;
}
