import AppShell from "@/components/app-shell";
import TutorChat from "./tutor-chat";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function TutorPage() {
  const user = await requireUser();
  const [profile, enrollments] = await Promise.all([
    db.studentProfile.findUnique({ where: { userId: user.id } }),
    db.courseEnrollment.findMany({ where: { userId: user.id, status: { in: ["ACTIVE", "COMPLETED"] } }, include: { course: true }, orderBy: { enrolledAt: "desc" } }),
  ]);
  const name = profile ? `${profile.firstName} ${profile.lastName}` : user.studentId;
  const courses = enrollments.map((entry) => ({ id: entry.courseId, title: entry.course.title }));
  return <AppShell name={name} studentId={user.studentId}><div className="page-heading"><div><h1>Tumbuleke Academy AI Tutor</h1><p className="muted">Course-aware teaching support. The tutor can make mistakes and does not award official grades.</p></div></div><TutorChat courses={courses}/></AppShell>;
}
