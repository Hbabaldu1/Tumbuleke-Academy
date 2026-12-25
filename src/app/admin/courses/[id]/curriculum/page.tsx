import Link from "next/link";
import { notFound } from "next/navigation";
import AppShell from "@/components/app-shell";
import { createCurriculumItemAction, setCurriculumPublishedAction } from "@/app/actions/admin-curriculum";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function CourseCurriculumPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole(["SUPER_ADMIN", "ACADEMY_ADMIN", "INSTRUCTOR"]);
  const { id } = await params;
  const course = await db.course.findUnique({ 
    where: { id },
    include: { 
        modules: { 
            orderBy: { position: "asc" },
            include: { 
                lessons: { 
                    orderBy: { position: "asc" },
                    include: { 
                        materials: { orderBy: { updatedAt: "desc" } },
                    }, 
                }, 
            }, 
        }, 
    },
});
  if (!course) notFound();
  return <AppShell name="Course curriculum" admin><div className="page-heading"><div><h1>{course.title} curriculum</h1><p className="muted">Only published material from a student’s enrolled course is eligible for tutor retrieval.</p></div><Link className="btn secondary" href={`/admin/courses/${course.id}`}>Course details</Link></div><form className="card" action={createCurriculumItemAction}><input type="hidden" name="courseId" value={course.id}/><div className="form-grid"><div className="field"><label htmlFor="moduleTitle">Module title</label><input id="moduleTitle" name="moduleTitle" maxLength={160} required/></div><div className="field"><label htmlFor="lessonTitle">Lesson title</label><input id="lessonTitle" name="lessonTitle" maxLength={160} required/></div><div className="field full"><label htmlFor="lessonSummary">Lesson summary</label><textarea id="lessonSummary" name="lessonSummary" maxLength={1000}/></div><div className="field"><label htmlFor="materialTitle">Material title</label><input id="materialTitle" name="materialTitle" maxLength={160} required/></div><div className="field"><label htmlFor="sourceUri">Source URL (HTTPS)</label><input id="sourceUri" name="sourceUri" type="url" placeholder="https://..."/></div><div className="field full"><label htmlFor="content">Material text</label><textarea id="content" name="content" minLength={20} maxLength={12000} required/></div><div className="field full"><label><input type="checkbox" name="publish"/> Publish module, lesson and material now</label></div></div><div className="form-actions"><button className="btn">Add curriculum material</button></div></form><section className="section"><h2>Published and draft materials</h2>{course.modules.length ? course.modules.map((module) => <article className="card section" key={module.id}><h3>{module.title} {module.published && <span className="badge">Published</span>}</h3>{module.lessons.map((lesson) => <div key={lesson.id}><h4>{lesson.title}</h4>{lesson.summary && <p className="muted">{lesson.summary}</p>}{lesson.materials.map((material) => <div className="card" key={material.id}><strong>{material.title}</strong><p>{material.content.slice(0, 360)}{material.content.length > 360 ? "..." : ""}</p><p className="muted">{material.published ? "Available to enrolled students and tutor retrieval" : "Draft; not available to students or tutor"}</p><form action={setCurriculumPublishedAction}><input type="hidden" name="materialId" value={material.id}/><input type="hidden" name="publish" value={material.published ? "false" : "true"}/><button className="btn secondary">{material.published ? "Unpublish material" : "Publish material"}</button></form></div>)}</div>)}</article>) : <div className="empty">No modules or materials have been added to this course.</div>}</section></AppShell>;
}
