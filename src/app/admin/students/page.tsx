import AppShell from "@/components/app-shell";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { setStudentStatusAction } from "@/app/actions/admin";

export default async function StudentsAdminPage() {
  await requireRole(["SUPER_ADMIN","ACADEMY_ADMIN"]);
  const users = await db.user.findMany({where:{roles:{some:{role:"STUDENT"}}},include:{profile:true,onboarding:true,enrollments:{include:{course:true}}},orderBy:{createdAt:"desc"}});
  return <AppShell name="Student management" admin><div className="page-heading"><div><h1>Students</h1><p className="muted">{users.length} registered students</p></div></div><div className="table-wrap"><table><thead><tr><th>Student</th><th>ID</th><th>Phone</th><th>Status</th><th>Onboarding</th><th>Enrolments</th><th>Action</th></tr></thead><tbody>{users.map((user) => <tr key={user.id}><td>{user.profile ? `${user.profile.firstName} ${user.profile.lastName}` : "Profile incomplete"}</td><td>{user.studentId}</td><td>{user.phone}</td><td><span className="badge">{user.status}</span></td><td>{user.onboarding?.completed ? "Completed" : `Step ${user.onboarding?.currentStep ?? 1}`}</td><td>{user.enrollments.length}</td><td><form action={setStudentStatusAction}><input type="hidden" name="userId" value={user.id}/><select name="status" defaultValue={user.status}><option>ACTIVE</option><option>PENDING</option><option>SUSPENDED</option></select><button className="btn secondary" style={{marginLeft:8,minHeight:36,padding:"6px 10px"}}>Update</button></form></td></tr>)}</tbody></table></div></AppShell>;
}
