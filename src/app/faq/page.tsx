import Link from "next/link";
import type { Metadata } from "next";
import { createMetadata } from "@/lib/seo";

export const metadata: Metadata = createMetadata({ title: "Frequently Asked Questions | Tumbuleke Academy", description: "Answers about Tumbuleke Academy accounts, online courses, enrolment and AI Tutor learning support.", path: "/faq" });

const questions = [
  ["What is Tumbuleke Academy?", "Tumbuleke Academy is an online learning platform for discovering published courses, managing enrolments and accessing learning support."],
  ["How do I get started?", "Browse the public course catalogue, review course information and create an account through the registration page."],
  ["Can I view courses before registering?", "Yes. Published course descriptions and available curriculum information can be viewed in the public course catalogue."],
  ["How do I access my learning dashboard?", "Register and complete the required account verification and onboarding steps. Your dashboard is available after signing in."],
  ["What is the AI Tutor?", "The AI Tutor provides educational assistance. Its responses can contain mistakes and do not represent official grades, certifications or assessment results."],
  ["Are all courses open for enrolment?", "Not necessarily. A published course may be visible even when enrolment is closed. Check the individual course page for its current status."],
];

export default function FAQPage() {
  return <main className="shell"><header className="site-header"><Link className="brand" href="/"><span className="brand-mark">TA</span><span>Tumbuleke Academy</span></Link><Link className="btn" href="/register">Register</Link></header><article className="content"><h1>Frequently asked questions</h1>{questions.map(([question, answer]) => <section className="section" key={question}><h2>{question}</h2><p>{answer}</p></section>)}<p>Still need help? <Link href="/contact">Contact the Academy</Link>.</p></article></main>;
}
