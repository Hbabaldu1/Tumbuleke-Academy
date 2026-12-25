import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { courseSlug, pageMetadata, safeJsonLd, absoluteUrl, siteName } from "@/lib/seo";
import { getSession } from "@/lib/auth";
import { enrolAction } from "@/app/actions/student";

type Props = { params: Promise<{ slug: string }> };

async function getCourse(slug: string) {
  const courses = await db.course.findMany({
    where: { status: "PUBLISHED" },
    include: {
      category: true,
      modules: {
        where: { published: true },
        orderBy: { position: "asc" },
        include: { lessons: { where: { published: true }, orderBy: { position: "asc" }, select: { id: true, title: true, summary: true } } },
      },
    },
  });
  const exact = courses.find((course) => courseSlug(course.title, course.courseCode) === slug);
  if (exact) return exact;
  const separator = slug.lastIndexOf("--");
  if (separator >= 0) {
    const codePart = slug.slice(separator + 2);
    const prior = courses.find((course) => courseSlug(course.title, course.courseCode).endsWith(`--${codePart}`));
    if (prior) permanentRedirect(`/courses/${courseSlug(prior.title, prior.courseCode)}`);
  }
  return null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const course = await getCourse(slug);
  if (!course) return pageMetadata("Course not found", "This course is not currently available.", "/courses");
  return pageMetadata(course.title, course.description.slice(0, 160), `/courses/${courseSlug(course.title, course.courseCode)}`);
}

export default async function PublicCoursePage({ params }: Props) {
  const { slug } = await params;
  const course = await getCourse(slug);
  if (!course) notFound();
  const user = await getSession();
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.title,
    description: course.description,
    courseCode: course.courseCode,
    provider: { "@type": "Organization", name: siteName, url: absoluteUrl("/") },
    educationalLevel: course.level,
  };
  return <main className="shell"><header className="site-header"><Link className="brand" href="/"><span className="brand-mark">TA</span><span>{siteName}</span></Link><nav className="header-actions" aria-label="Main navigation"><Link href="/courses">All courses</Link><Link className="btn secondary" href={user ? "/dashboard" : "/login"}>{user ? "My learning" : "Sign in"}</Link></nav></header><article className="content"><nav aria-label="Breadcrumb"><Link href="/">Home</Link> / <Link href="/courses">Courses</Link> / <span aria-current="page">{course.title}</span></nav><p className="badge">{course.category.name}</p><h1>{course.title}</h1><p className="muted">{course.description}</p><div className="card-grid section"><section className="card"><h2>Course details</h2><p><strong>Level:</strong> {course.level}</p>{course.duration && <p><strong>Duration:</strong> {course.duration}</p>}{course.instructorName && <p><strong>Instructor:</strong> {course.instructorName}</p>}<p><strong>Course code:</strong> {course.courseCode}</p></section><section className="card"><h2>Who this course is for</h2><p>{course.prerequisites ? `Prerequisites: ${course.prerequisites}` : "No prerequisites have been specified for this course."}</p><p>{course.enrollmentOpen ? "Enrolment is currently open." : "Enrolment is currently closed."}</p>{course.enrollmentOpen && (user ? <form action={enrolAction}><input type="hidden" name="courseId" value={course.id}/><button className="btn">Enrol in this course</button></form> : <Link className="btn" href="/register">Create an account to enrol</Link>)}</section></div>{course.objectives && <section className="section"><h2>Learning objectives</h2><p>{course.objectives}</p></section>}{course.modules.length > 0 && <section className="section"><h2>Course outline</h2>{course.modules.map((module) => <article className="card section" key={module.id}><h3>{module.title}</h3>{module.description && <p>{module.description}</p>}{module.lessons.map((lesson) => <div key={lesson.id}><h4>{lesson.title}</h4>{lesson.summary && <p className="muted">{lesson.summary}</p>}</div>)}</article>)}</section>}<section className="section"><h2>Continue your learning journey</h2><p>Explore other available courses or create an account to manage your learning.</p><Link className="btn" href="/courses">Explore courses</Link></section></article><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(structuredData) }}/></main>;
}
