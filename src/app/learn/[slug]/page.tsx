import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { createMetadata, courseSlug, safeJsonLd, siteUrl } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

async function getCourse(slug: string) {
  const id = slug.slice(slug.lastIndexOf("-") + 1);
  if (!id || id === slug) return null;
  return db.course.findFirst({
    where: { id, status: "PUBLISHED" },
    include: {
      category: true,
      modules: {
        where: { published: true },
        orderBy: { position: "asc" },
        include: {
          lessons: {
            where: { published: true },
            orderBy: { position: "asc" },
            select: { title: true, summary: true },
          },
        },
      },
    },
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const course = await getCourse(slug);
  if (!course) {
    return createMetadata({
      title: "Course not found",
      description: "This course is not publicly available.",
      path: "/learn/" + slug,
      noIndex: true,
    });
  }
  const canonicalSlug = courseSlug(course.title, course.id);
  const description = (course.description || ("Explore " + course.title + " at Tumbuleke Academy.")).slice(0, 160);
  return createMetadata({
    title: course.title + " | Tumbuleke Academy",
    description,
    path: "/learn/" + canonicalSlug,
  });
}

export default async function PublicCoursePage({ params }: Props) {
  const { slug } = await params;
  const course = await getCourse(slug);
  if (!course) notFound();

  const canonicalSlug = courseSlug(course.title, course.id);
  if (slug !== canonicalSlug) redirect("/learn/" + canonicalSlug);

  const objectives = (course.objectives ?? "").split(/\r?\n/).map((item) => item.trim()).filter(Boolean);
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Course",
        name: course.title,
        description: course.description,
        provider: { "@type": "Organization", name: "Tumbuleke Academy", url: siteUrl("/") },
        educationalLevel: course.level,
        ...(course.instructorName ? { instructor: { "@type": "Person", name: course.instructorName } } : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl("/") },
          { "@type": "ListItem", position: 2, name: "Courses", item: siteUrl("/learn") },
          { "@type": "ListItem", position: 3, name: course.title, item: siteUrl("/learn/" + canonicalSlug) },
        ],
      },
    ],
  };

  return <main className="shell">
    <header className="site-header">
      <Link className="brand" href="/"><span className="brand-mark">TA</span><span>Tumbuleke Academy</span></Link>
      <div className="header-actions"><Link href="/learn">All courses</Link><Link className="btn secondary" href="/login">Sign in</Link><Link className="btn" href="/register">Register</Link></div>
    </header>
    <article className="content">
      <nav aria-label="Breadcrumb"><Link href="/">Home</Link> / <Link href="/learn">Courses</Link> / <span aria-current="page">{course.title}</span></nav>
      <span className="badge">{course.category.name}</span>
      <h1>{course.title}</h1>
      <p className="muted">{course.description}</p>
      <div className="card">
        <p><strong>Level:</strong> {course.level}</p>
        <p><strong>Duration:</strong> {course.duration ?? "Not specified"}</p>
        <p><strong>Instructor:</strong> {course.instructorName ?? "Not specified"}</p>
        <p><strong>Enrolment:</strong> {course.enrollmentOpen ? "Currently open" : "Currently closed"}</p>
        {course.enrollmentOpen ? <Link className="btn" href="/register">Register to enrol</Link> : <p className="muted">Registration for this course is not currently open.</p>}
      </div>
      {objectives.length > 0 && <section className="section"><h2>Learning objectives</h2><ul>{objectives.map((item, index) => <li key={index}>{item}</li>)}</ul></section>}
      {course.prerequisites && <section className="section"><h2>Prerequisites</h2><p>{course.prerequisites}</p></section>}
      {course.modules.length > 0 && <section className="section">
        <h2>Published curriculum</h2>
        {course.modules.map((module) => <article className="card" key={module.id}>
          <h3>{module.title}</h3>
          {module.description && <p>{module.description}</p>}
          {module.lessons.length > 0 && <ul>{module.lessons.map((lesson) => <li key={lesson.title}><strong>{lesson.title}</strong>{lesson.summary ? " — " + lesson.summary : ""}</li>)}</ul>}
        </article>)}
      </section>}
      <section className="section"><h2>Continue your learning journey</h2><p>Create an account to register and explore enrolment options.</p><Link className="btn" href="/register">Get started</Link></section>
    </article>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(structuredData) }} />
  </main>;
}
