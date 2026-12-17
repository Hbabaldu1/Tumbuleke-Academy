import Link from "next/link";
import { logoutAction } from "@/app/actions/auth";

export default function AppShell({ name, studentId, admin = false, children }: { name: string; studentId?: string; admin?: boolean; children: React.ReactNode }) {
  return <main className="app-layout"><aside className="sidebar"><Link className="brand" href={admin ? "/admin" : "/dashboard"}><span className="brand-mark">TA</span><span>Tumbuleke</span></Link><p className="muted" style={{ color:"#b9cbbf", fontSize:13 }}>{name}{studentId ? ` · ${studentId}` : ""}</p><nav>{admin ? <><Link href="/admin">Overview</Link><Link href="/admin/students">Students</Link><Link href="/admin/courses">Courses</Link><Link href="/admin/enrollments">Enrolments</Link></> : <><Link href="/dashboard">Dashboard</Link><Link href="/courses">Courses</Link><Link href="/onboarding">Onboarding</Link><Link href="/profile">Profile & settings</Link></>}<form action={logoutAction}><button type="submit">Sign out</button></form></nav></aside><section className="app-main"><header className="app-topbar"><span className="muted">{name}</span></header><div className="content">{children}</div></section></main>;
}
