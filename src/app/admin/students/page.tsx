import AppShell from "@/components/app-shell";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { setStudentStatusAction } from "@/app/actions/admin";
import Link from "next/link";

export default async function StudentsAdminPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; from?: string; to?: string }> }) {
  await requireRole(["SUPER_ADMIN","ACADEMY_ADMIN"]);
  const params = await searchParams;
  const q = params.q?.trim().slice(0, 100) ?? "";
  const status = ["PENDING", "ACTIVE", "SUSPENDED"].includes(params.status ?? "") ? params.status as "PENDING" | "ACTIVE" | "SUSPENDED" : undefined;
  const createdAt: { gte?: Date; lte?: Date } = {};
  if (params.from && !Number.isNaN(Date.parse(params.from))) createdAt.gte = new Date(params.from);
  if (params.to && !Number.isNaN(Date.parse(params.to))) createdAt.lte = new Date(`${params.to}T23:59:59.999Z`);
  const users = await db.user.findMany({
    where: {
      roles: { some: { role: "STUDENT" } },
      ...(status ? { status } : {}),
      ...(Object.keys(createdAt).length ? { createdAt } : {}),
      ...(q ? { OR: [
        { studentId: { contains: q } }, { phone: { contains: q } }, { email: { contains: q } },
        { profile: { is: { firstName: { contains: q } } } }, { profile: { is: { lastName: { contains: q } } } },
      ] } : {}),
    },
    include: { profile: true, onboarding: true, enrollments: { include: { course: true } } },
    orderBy: { createdAt: "desc" },
  });
  return <AppShell name="Student management" admin><div className="page-heading"><div><h1>Students</h1><p className="muted">{users.length} matching students</p></div></div><form className="card form-grid" method="get"><div className="field"><label htmlFor="q">Search ID, name, phone or email</label><input id="q" name="q" defaultValue={q}/></div><div className="field"><label htmlFor="status">Status</label><select id="status" name="status" defaultValue={status ?? ""}><option value="">All statuses</option><option>PENDING</option><option>ACTIVE</option><option>SUSPENDED</option></select></div><div className="field"><label htmlFor="from">Registered from</label><input id="from" name="from" type="date" defaultValue={params.from}/></div><div className="field"><label htmlFor="to">Registered to</label><input id="to" name="to" type="date" defaultValue={params.to}/></div><div className="field"><button className="btn">Apply filters</button></div></form><div className="table-wrap section"><table><thead><tr><th>Student</th><th>ID</th><th>Phone</th><th>Verification</th><th>Status</th><th>Onboarding</th><th>Enrolments</th><th>Action</th></tr></thead><tbody>{users.map((user) => <tr key={user.id}><td><Link href={`/admin/students/${user.id}`}>{user.profile ? `${user.profile.firstName} ${user.profile.lastName}` : "Profile incomplete"}</Link></td><td>{user.studentId}</td><td>{user.phone}</td><td>{user.phoneVerified ? "Verified" : "Pending"}</td><td><span className="badge">{user.status}</span></td><td>{user.onboarding?.completed ? "Completed" : `Step ${user.onboarding?.currentStep ?? 1}`}</td><td>{user.enrollments.length}</td><td><form action={setStudentStatusAction}><input type="hidden" name="userId" value={user.id}/><select name="status" defaultValue={user.status}><option>ACTIVE</option><option>PENDING</option><option>SUSPENDED</option></select><button className="btn secondary" style={{marginLeft:8,minHeight:36,padding:"6px 10px"}}>Update</button></form></td></tr>)}</tbody></table></div></AppShell>;
}
