import Link from "next/link";
import { notFound } from "next/navigation";
import AppShell from "@/components/app-shell";
import { updateCourseAction } from "@/app/actions/admin";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function AdminCourseEditPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole(["SUPER_ADMIN", "ACADEMY_ADMIN"]);
  const { id } = await params;
  const course = await db.course.findUnique({ where: { id }, include: { category: true } });
  if (!course) notFound();
  return <AppShell name="Edit course" admin><div className="page-heading"><div><h1>Edit {course.title}</h1><p className="muted">{course.courseCode} · {course.status}</p></div><div className="header-actions"><Link className="btn secondary" href={`/admin/courses/${course.id}/curriculum`}>Manage curriculum</Link><Link className="btn secondary" href="/admin/courses">Back to courses</Link></div></div><form className="card" action={updateCourseAction}><input type="hidden" name="courseId" value={course.id}/><div className="form-grid"><div className="field"><label>Course code</label><input value={course.courseCode} disabled/></div><div className="field"><label>Title</label><input name="title" defaultValue={course.title} maxLength={160} required/></div><div className="field"><label>Category</label><input name="category" defaultValue={course.category.name} maxLength={100} required/></div><div className="field"><label>Level</label><select name="level" defaultValue={course.level}><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></div><div className="field"><label>Instructor</label><input name="instructorName" defaultValue={course.instructorName ?? ""}/></div><div className="field"><label>Duration</label><input name="duration" defaultValue={course.duration ?? ""}/></div><div className="field full"><label>Description</label><textarea name="description" defaultValue={course.description} maxLength={5000} required/></div><div className="field full"><label>Learning objectives</label><textarea name="objectives" defaultValue={course.objectives ?? ""}/></div><div className="field full"><label>Prerequisites</label><textarea name="prerequisites" defaultValue={course.prerequisites ?? ""}/></div></div><div className="form-actions"><button className="btn">Save course</button></div></form></AppShell>;
}
