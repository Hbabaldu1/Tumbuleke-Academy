import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { createMetadata, courseSlug } from "@/lib/seo";

export const dynamic = "force-dynamic";\n\nexport const metadata: Metadata = createMetadata({
  title: "Explore Online Courses | Tumbuleke Academy",
  description: "Explore published learning opportunities at Tumbuleke Academy. Review course details and register to begin your learning journey.",
  path: "/learn",
});

export default async function PublicCoursesPage() {
  const courses = await db.course.findMany({
    where: { status: "PUBLISHED" },
    include: { category: true },
    orderBy: { title: "asc" },
  });

  return <main className="shell">
    <header className="site-header"><Link className="brand" href="/"><span className="brand-mark">TA</span><span>Tumbuleke Academy</span></Link><nav className="header-actions"><Link href="/about">About</Link><Link className="btn secondary" href="/login">Sign in</Link><Link className="btn" href="/register">Register</Link></nav></header>
    <section className="content">
      <div className="page-heading"><div><span className="badge">Course catalogue</span><h1>Explore learning opportunities</h1><p className="muted">Browse courses currently published by Tumbuleke Academy. Course availability and enrolment status are shown on each course page.</p></div></div>
      {courses.length ? <div className="card-grid">{courses.map((course) => <article className="card" key={course.id}><span className="badge">{course.category.name}</span><h2>{course.title}</h2><p className="muted">{course.description}</p><p><strong>Level:</strong> {course.level}</p><p><strong>Duration:</strong> {course.duration ?? "Not specified"}</p><Link className="btn secondary" href={`/learn/${courseSlug(course.title, course.id)}`}>View course details</Link></article>)}</div> : <div className="empty">There are no published courses to display at the moment. Please check again later.</div>}
      <section className="section"><h2>Ready to start learning?</h2><p>Create an account to continue to registration and course enrolment.</p><Link className="btn" href="/register">Create an account</Link></section>
    </section>
  </main>;
}
