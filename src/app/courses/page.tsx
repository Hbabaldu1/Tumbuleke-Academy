import Link from "next/link";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { enrolAction } from "@/app/actions/student";
import { courseSlug, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("Online courses", "Explore published courses at Tumbuleke Academy. Review course descriptions, levels and enrolment availability.", "/courses");

export default async function CoursesPage() {
  const user = await getSession();
  const [courses, enrollments] = await Promise.all([
    db.course.findMany({
      where: { status: "PUBLISHED" },
      include: { category: true },
      orderBy: { title: "asc" },
    }),
    user ? db.courseEnrollment.findMany({ where: { userId: user.id }, select: { courseId: true } }) : Promise.resolve([]),
  ]);
  const enrolled = new Set(enrollments.map((item) => item.courseId));
  return <main className="shell"><header className="site-header"><Link className="brand" href="/"><span className="brand-mark">TA</span><span>Tumbuleke Academy</span></Link><nav className="header-actions" aria-label="Main navigation"><Link href="/about">About</Link><Link href="/faq">FAQ</Link><Link className="btn secondary" href={user ? "/dashboard" : "/login"}>{user ? "My learning" : "Sign in"}</Link></nav></header><section className="content"><div className="page-heading"><div><h1>Explore courses</h1><p className="muted">Discover published learning opportunities from Tumbuleke Academy.</p></div></div>{courses.length ? <div className="card-grid">{courses.map((course) => <article className="card" key={course.id}><span className="badge">{course.category.name}</span><h2>{course.title}</h2><p className="muted">{course.description}</p><p><strong>Level:</strong> {course.level}</p>{course.duration && <p><strong>Duration:</strong> {course.duration}</p>}<Link className="btn secondary" href={`/courses/${courseSlug(course.title, course.courseCode)}`}>View course details</Link><div className="section">{enrolled.has(course.id) ? <span className="badge">Enrolled</span> : course.enrollmentOpen ? user ? <form action={enrolAction}><input type="hidden" name="courseId" value={course.id}/><button className="btn">Enrol</button></form> : <Link className="btn" href="/register">Register to enrol</Link> : <span className="muted">Enrolment currently closed</span>}</div></article>)}</div> : <div className="empty">There are no published courses available at the moment.</div>}</section></main>;
}
