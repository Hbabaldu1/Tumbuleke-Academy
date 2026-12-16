import AppShell from "@/components/app-shell";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";

export default async function AdminPage() {
  const admin = await requireRole(["SUPER_ADMIN","ACADEMY_ADMIN","INSTRUCTOR"]);
  const [students, active, suspended, onboarding, courses, enrollments, completedEnrollments] = await Promise.all([
    db.user.count({where:{roles:{some:{role:"STUDENT"}}}}), db.user.count({where:{roles:{some:{role:"STUDENT"}},status:"ACTIVE"}}), db.user.count({where:{roles:{some:{role:"STUDENT"}},status:"SUSPENDED"}}), db.onboardingProgress.count({where:{completed:true}}), db.course.count(), db.courseEnrollment.count(), db.courseEnrollment.count({where:{status:"COMPLETED"}})
  ]);
  const incomplete = Math.max(0, students - onboarding);
  return <AppShell name="Administration" admin><div className="page-heading"><div><h1>Academy overview</h1><p className="muted">Live database analytics</p></div></div><section className="stats-grid"><article className="stat"><span className="muted">Students</span><strong>{students}</strong></article><article className="stat"><span className="muted">Active</span><strong>{active}</strong></article><article className="stat"><span className="muted">Suspended</span><strong>{suspended}</strong></article><article className="stat"><span className="muted">Onboarding complete</span><strong>{onboarding}</strong></article><article className="stat"><span className="muted">Incomplete onboarding</span><strong>{incomplete}</strong></article><article className="stat"><span className="muted">Courses</span><strong>{courses}</strong></article><article className="stat"><span className="muted">Enrolments</span><strong>{enrollments}</strong></article><article className="stat"><span className="muted">Completed enrolments</span><strong>{completedEnrollments}</strong></article></section></AppShell>;
}
