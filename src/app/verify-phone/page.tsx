import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import VerifyPhoneForm from "./verify-phone-form";

export default async function VerifyPhonePage() {
  const user = await getSession();
  if (!user) redirect("/login");
  if (user.phoneVerified) redirect("/onboarding");
  return <main className="auth-layout"><aside className="auth-aside"><span className="badge">Phone verification</span><h1>Confirm it is really you.</h1><p>We sent a short-lived code to your registered phone number. Your account stays pending until verification.</p></aside><section className="auth-panel"><VerifyPhoneForm maskedPhone={`${user.phone.slice(0, 4)}••••${user.phone.slice(-3)}`} /></section></main>;
}
