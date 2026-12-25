import Link from "next/link";
import { pageMetadata, siteName } from "@/lib/seo";

export const metadata = pageMetadata("AI Tutor learning support", "Learn about the authenticated AI Tutor available to Tumbuleke Academy learners.", "/ai-tutor");

export default function AITutorOverviewPage() {
  return <main className="shell"><header className="site-header"><Link className="brand" href="/">{siteName}</Link><Link href="/courses">Courses</Link></header><article className="content"><h1>AI Tutor learning support</h1><p>The Tumbuleke Academy AI Tutor is an authenticated study-support feature designed to help learners explore topics and practise learning activities.</p><h2>Available learning modes</h2><ul><li>Learn</li><li>Practice</li><li>Quiz</li><li>Explain</li><li>Revision</li><li>Study Plan</li></ul><h2>Use it as a learning aid</h2><p>AI-generated explanations and practice content can contain errors. Review important information and use course materials and instructor guidance where available. Practice quizzes do not award Academy grades or certificates.</p><p>AI Tutor conversations are private to the authenticated learner and are not public learning resources.</p><Link className="btn" href="/login">Sign in to access the AI Tutor</Link></article></main>;
}
