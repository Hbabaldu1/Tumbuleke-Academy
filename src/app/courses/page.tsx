import AppShell from "@/components/app-shell";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { enrolAction } from "@/app/actions/student";

export default async function CoursesPage() {
  const user = await requireUser();
  const [profile, courses, enrollments] = await Promise.all([db.studentProfile.findUnique({ where:{userId:user.id} }), db.course.findMany({ where:{status:"PUBLISHED", enrollmentOpen:true}, include:{category:true}, orderBy:{title:"asc"} }), db.courseEnrollment.findMany({where:{userId:user.id}, select:{courseId:true}})]);
  const enrolled = new Set(enrollments.map((item) => item.courseId));
  const name = profile ? `${profile.firstName} ${profile.lastName}` : user.studentId;
  return <AppShell name={name} studentId={user.studentId}><div className="page-heading"><div><h1>Course discovery</h1><p className="muted">Find your next learning opportunity</p></div></div>{courses.length ? <div className="card-grid">{courses.map((course) => <article className="card" key={course.id}><span className="badge">{course.category.name}</span><h3>{course.title}</h3><p className="muted">{course.description}</p><p><strong>Level:</strong> {course.level}</p><p><strong>Duration:</strong> {course.duration ?? "Not specified"}</p><p><strong>Requirements:</strong> {course.prerequisites ?? "No prerequisites"}</p>{enrolled.has(course.id) ? <span className="badge">Enrolled</span> : <form action={enrolAction}><input type="hidden" name="courseId" value={course.id}/><button className="btn">Enrol</button></form>}</article>)}</div> : <div className="empty">No published courses are currently open for enrolment.</div>}</AppShell>;
}
