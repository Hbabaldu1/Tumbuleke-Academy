import Link from "next/link";
import { pageMetadata, siteName } from "@/lib/seo";

export const metadata = pageMetadata("Learning methodology", "How learners discover courses, enrol and use their learning dashboard at Tumbuleke Academy.", "/learning-methodology");

export default function LearningMethodologyPage() {
  return <main className="shell"><header className="site-header"><Link className="brand" href="/">{siteName}</Link><Link href="/courses">Explore courses</Link></header><article className="content"><h1>How learning works</h1><p>Tumbuleke Academy brings course discovery, enrolment and learner account tools together in one online platform.</p><ol><li><h2>Explore published courses</h2><p>Review course descriptions, learning levels, prerequisites and enrolment availability.</p></li><li><h2>Create your learner account</h2><p>Register and complete the required account verification and onboarding steps.</p></li><li><h2>Enrol in an available course</h2><p>Choose a course that is published and open for enrolment.</p></li><li><h2>Continue from your dashboard</h2><p>Use your private learner account to view your learning information and available tools.</p></li><li><h2>Use learning support tools</h2><p>Signed-in learners can access the AI Tutor as an additional study-support feature.</p></li></ol><Link className="btn" href="/courses">Browse courses</Link></article></main>;
}
