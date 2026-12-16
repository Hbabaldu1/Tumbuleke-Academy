"use client";

import { useActionState } from "react";
import { forgotPasswordAction } from "@/app/actions/account";

export default function ForgotPasswordPage() {
  const [result, action, pending] = useActionState(async (_state: {ok:boolean;message:string}|undefined, formData:FormData) => forgotPasswordAction(formData), undefined);
  return <main className="auth-layout"><aside className="auth-aside"><h1>Recover your account</h1><p>Use the email or verified phone number associated with your account.</p></aside><section className="auth-panel"><form className="form-card" action={action}><h1>Forgot password</h1>{result && <p className="notice">{result.message}</p>}<div className="field"><label>Email or phone number</label><input name="identifier" required /></div><div className="form-actions"><a className="btn secondary" href="/login">Back to sign in</a><button className="btn" disabled={pending}>{pending ? "Submitting..." : "Request reset"}</button></div></form></section></main>;
}
