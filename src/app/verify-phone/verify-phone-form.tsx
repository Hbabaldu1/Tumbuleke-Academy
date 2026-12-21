"use client";

import { useActionState } from "react";
import { resendPhoneCodeAction, verifyPhoneAction } from "@/app/actions/account";

export default function VerifyPhoneForm({ maskedPhone }: { maskedPhone: string }) {
  const [verifyResult, verifyAction, verifying] = useActionState(async (state: { ok: boolean; message: string } | undefined, formData: FormData) => { void state; return verifyPhoneAction(formData); }, undefined);
  const [resendResult, resendAction, resending] = useActionState(async (state: { ok: boolean; message: string } | undefined) => { void state; return resendPhoneCodeAction(); }, undefined);
  return <div className="form-card"><h1>Verify phone</h1><p className="muted">Code sent to {maskedPhone}.</p>{verifyResult && !verifyResult.ok && <p className="notice error">{verifyResult.message}</p>}<form action={verifyAction}><div className="field"><label htmlFor="code">Six-digit code</label><input id="code" name="code" inputMode="numeric" pattern="[0-9]{6}" autoComplete="one-time-code" maxLength={6} required /></div><div className="form-actions"><button className="btn" disabled={verifying}>{verifying ? "Verifying..." : "Verify number"}</button></div></form><form action={resendAction} style={{ marginTop: 16 }}>{resendResult && <p className={resendResult.ok ? "notice" : "notice error"}>{resendResult.message}</p>}<button className="btn secondary" disabled={resending}>{resending ? "Sending..." : "Resend code"}</button></form></div>;
}
