import Link from "next/link";
import AppShell from "@/components/app-shell";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function DashboardPage() {
  const user = await requireUser();
  const [profile, onboarding, enrollments, tutorSessions, recentActivity] = await Promise.all([
    db.studentProfile.findUnique({ where: { userId: user.id } }),
    db.onboardingProgress.findUnique({ where: { userId: user.id } }),
    db.courseEnrollment.findMany({ where: { userId: user.id }, include: { course: true }, orderBy: { enrolledAt: "desc" } }),
    db.aIConversation.count({ where: { userId: user.id } }),
    db.studentLearningActivity.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 5, select: { id: true, type: true, topic: true, createdAt: true } }),
  ]);
  const name = profile ? `${profile.firstName} ${profile.middleName ? `${profile.middleName} ` : ""}${profile.lastName}` : user.studentId;
  const active = enrollments.filter((item) => item.status === "ACTIVE").length;
  const completed = enrollments.filter((item) => item.status === "COMPLETED").length;
  const profileComplete = profile?.profileCompleted ? 100 : 55;
  return <AppShell name={name} studentId={user.studentId}><div className="page-heading"><div><h1>Learning dashboard</h1><p className="muted">Welcome back, {profile?.firstName ?? "Student"}</p></div><Link className="btn" href="/courses">Browse courses</Link></div><section className="stats-grid"><article className="stat"><span className="muted">Enrolled</span><strong>{enrollments.length}</strong></article><article className="stat"><span className="muted">Active</span><strong>{active}</strong></article><article className="stat"><span className="muted">Completed</span><strong>{completed}</strong></article><article className="stat"><span className="muted">Profile</span><strong>{profileComplete}%</strong></article></section><section className="section"><div className="section-header"><h2>My courses</h2></div>{enrollments.length ? <div className="card-grid">{enrollments.map((item) => <article className="card" key={item.id}><span className="badge">{item.status}</span><h3>{item.course.title}</h3><p className="muted">{item.course.level} · {item.course.duration ?? "Duration not specified"}</p><div className="progress"><span style={{ width:`${item.progress}%` }}/></div><p>{item.progress}% complete</p></article>)}</div> : <div className="empty">You have no course enrolments yet. <Link href="/courses">Browse courses</Link></div>}</section><section className="section"><div className="section-header"><h2>Observed learning activity</h2><Link href="/tutor">Open AI Tutor</Link></div><div className="card"><p><strong>Tutor conversations:</strong> {tutorSessions}</p><p className="muted">These counts reflect recorded activity only, not proficiency or course mastery.</p>{recentActivity.length ? <ul>{recentActivity.map((item) => <li key={item.id}>{item.type.replaceAll("_", " ")}{item.topic ? ` · ${item.topic}` : ""} · {item.createdAt.toLocaleDateString()}</li>)}</ul> : <p className="muted">No learning activity recorded yet.</p>}</div></section><section className="section"><div className="section-header"><h2>Account overview</h2></div><div className="card"><p><strong>Student ID:</strong> {user.studentId}</p><p><strong>Account status:</strong> {user.status}</p><p><strong>Onboarding:</strong> {onboarding?.completed ? "Completed" : `In progress (step ${onboarding?.currentStep ?? 1})`}</p>{!onboarding?.completed && <Link className="btn secondary" href="/onboarding">Resume onboarding</Link>}</div></section></AppShell>;
}
