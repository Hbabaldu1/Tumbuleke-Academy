import Link from "next/link";
import { pageMetadata, siteName } from "@/lib/seo";

export const metadata = pageMetadata("About Tumbuleke Academy", "Learn about Tumbuleke Academy and its online learning platform.", "/about");

export default function AboutPage() {
  return <main className="shell"><header className="site-header"><Link className="brand" href="/">{siteName}</Link><Link href="/courses">Explore courses</Link></header><article className="content"><h1>About Tumbuleke Academy</h1><p>Tumbuleke Academy is an online learning platform designed to help learners explore courses, build knowledge and manage their learning journey.</p><h2>Learning in one place</h2><p>Learners can discover published courses, create an account, enrol where registration is open and access their learning dashboard. The platform also includes an AI Tutor experience for authenticated learners.</p><h2>Our approach</h2><p>We aim to make learning accessible through clear course information, a guided account experience and tools that support independent study.</p><Link className="btn" href="/courses">Browse available courses</Link></article></main>;
}
