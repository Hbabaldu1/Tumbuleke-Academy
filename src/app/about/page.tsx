import Link from "next/link";
import type { Metadata } from "next";
import { createMetadata } from "@/lib/seo";

export const metadata: Metadata = createMetadata({ title: "About Tumbuleke Academy", description: "Learn about Tumbuleke Academy's online learning platform and its student-focused approach to course discovery and learning support.", path: "/about" });

export default function AboutPage() {
  return <main className="shell"><header className="site-header"><Link className="brand" href="/"><span className="brand-mark">TA</span><span>Tumbuleke Academy</span></Link><div className="header-actions"><Link href="/learn">Courses</Link><Link className="btn" href="/register">Register</Link></div></header><article className="content"><h1>About Tumbuleke Academy</h1><p>Tumbuleke Academy is an online learning platform designed to help learners discover courses, manage enrolments and follow their learning activity in one place.</p><h2>A connected learning experience</h2><p>Students can create an account, complete their learning profile, explore published courses and access a personal dashboard. The platform also includes an AI Tutor designed to provide educational support alongside learning.</p><h2>Learning with clarity</h2><p>Course information is presented before registration so prospective learners can review available subjects, learning levels and published curriculum details.</p><p>Explore the <Link href="/learn">course catalogue</Link> or read about our <Link href="/learning-methodology">learning methodology</Link>.</p><Link className="btn" href="/register">Create an account</Link></article></main>;
}
