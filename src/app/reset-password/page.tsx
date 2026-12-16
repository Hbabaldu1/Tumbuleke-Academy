import { redirect } from "next/navigation";
import { resetPasswordAction } from "@/app/actions/account";

export default function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  return <ResetPasswordSearch searchParams={searchParams}/>;
}

async function ResetPasswordSearch({ searchParams }: { searchParams: Promise<{token?: string}> }) {
  const params = await searchParams;
  if (!params.token) redirect("/forgot-password");
  return <main className="auth-layout"><aside className="auth-aside"><h1>Choose a new password</h1></aside><section className="auth-panel"><form className="form-card" action={resetPasswordAction}><input type="hidden" name="token" value={params.token}/><h1>Reset password</h1><div className="form-grid"><div className="field"><label>New password</label><input name="password" type="password" minLength={10} required /></div><div className="field"><label>Confirm password</label><input name="passwordConfirmation" type="password" minLength={10} required /></div></div><div className="form-actions"><button className="btn">Update password</button></div></form></section></main>;
}
