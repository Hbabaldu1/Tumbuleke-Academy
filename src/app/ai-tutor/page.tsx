import Link from "next/link";
import type { Metadata } from "next";
import { createMetadata } from "@/lib/seo";

export const metadata: Metadata = createMetadata({ title: "AI Tutor Learning Support | Tumbuleke Academy", description: "Discover Tumbuleke Academy's AI Tutor, an authenticated learning assistant with course-aware study support.", path: "/ai-tutor" });

export default function AITutorOverviewPage() {
  return <main className="shell"><header className="site-header"><Link className="brand" href="/"><span className="brand-mark">TA</span><span>Tumbuleke Academy</span></Link><div className="header-actions"><Link href="/learn">Courses</Link><Link className="btn" href="/register">Register</Link></div></header><article className="content"><h1>AI Tutor learning support</h1><p>Tumbuleke Academy includes an AI Tutor to support students with explanations, practice, quizzes, revision and study planning.</p><h2>Designed to complement learning</h2><p>For signed-in students, the tutor can use relevant published learning materials associated with eligible course enrolments. When matching course material is unavailable, it may provide general educational guidance.</p><h2>Use AI thoughtfully</h2><p>AI-generated answers can be incomplete or incorrect. Verify important information with trusted learning materials and instructors. Practice quizzes do not award official Academy grades or certificates.</p><p>AI Tutor conversations are part of the authenticated student experience and are not public learning resources.</p><Link className="btn" href="/register">Create a student account</Link></article></main>;
}
