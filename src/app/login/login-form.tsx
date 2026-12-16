"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/actions/auth";

export default function LoginForm() {
  const [result, action, pending] = useActionState(async (_state: { ok: boolean; message: string } | undefined, formData: FormData) => loginAction(formData), undefined);
  return <form className="form-card" action={action}><h1>Sign in</h1><p className="muted">Use your student ID, email or phone number.</p>{result && !result.ok && <p className="notice error">{result.message}</p>}<div className="form-grid"><div className="field full"><label htmlFor="identifier">Student ID, email or phone</label><input id="identifier" name="identifier" required /></div><div className="field full"><label htmlFor="password">Password</label><input id="password" name="password" type="password" required /></div></div><p><a href="/forgot-password">Forgot password?</a></p><div className="form-actions"><a className="btn secondary" href="/register">Create account</a><button className="btn" disabled={pending}>{pending ? "Signing in..." : "Sign in"}</button></div></form>;
}
