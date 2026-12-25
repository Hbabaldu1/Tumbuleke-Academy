"use client";

import { useActionState } from "react";
import { registerAction } from "@/app/actions/auth";
import { initialRegistrationActionState, type RegistrationActionState } from "@/app/actions/auth-state";

export default function RegisterForm() {
  const submitRegistration = async (
    previousState: RegistrationActionState,
    formData: FormData,
  ): Promise<RegistrationActionState> => registerAction(previousState, formData);
  const [result, action, pending] = useActionState<RegistrationActionState, FormData>(submitRegistration, initialRegistrationActionState);
  return <form className="form-card" action={action}><h1>Create your student account</h1><p className="muted">Fields marked as such are optional where indicated.</p>{result.status === "error" && <><p className="notice error">{result.message}</p>{result.fieldErrors && <ul className="notice error">{Object.entries(result.fieldErrors).map(([field, messages]) => <li key={field}><strong>{field}:</strong> {messages.join("; ")}</li>)}</ul>}</>}<div className="form-grid">
  <div className="field"><label htmlFor="firstName">First name</label><input id="firstName" name="firstName" required /></div>
  <div className="field"><label htmlFor="middleName">Middle name (optional)</label><input id="middleName" name="middleName" /></div>
  <div className="field"><label htmlFor="lastName">Last name</label><input id="lastName" name="lastName" required /></div>
  <div className="field"><label htmlFor="dateOfBirth">Date of birth</label><input id="dateOfBirth" name="dateOfBirth" type="date" required /></div>
  <div className="field"><label htmlFor="gender">Gender (optional)</label><select id="gender" name="gender"><option value="">Prefer not to say</option><option>Female</option><option>Male</option><option>Non-binary</option><option>Other</option></select></div>
  <div className="field"><label htmlFor="phone">Phone number</label><input id="phone" name="phone" type="tel" placeholder="08012345678" required /></div>
  <div className="field"><label htmlFor="email">Email (optional)</label><input id="email" name="email" type="email" /></div>
  <div className="field"><label htmlFor="whatsapp">WhatsApp number (optional)</label><input id="whatsapp" name="whatsapp" type="tel" /></div>
  <div className="field"><label htmlFor="state">State of residence (optional)</label><input id="state" name="state" /></div>
  <div className="field"><label htmlFor="localGovernmentArea">Local Government Area (optional)</label><input id="localGovernmentArea" name="localGovernmentArea" /></div>
  <div className="field full"><label htmlFor="residentialAddress">Residential address (optional)</label><textarea id="residentialAddress" name="residentialAddress" /></div>
  <div className="field"><label htmlFor="educationalQualification">Highest educational qualification (optional)</label><input id="educationalQualification" name="educationalQualification" /></div>
  <div className="field"><label htmlFor="currentEducationalStatus">Current educational status (optional)</label><input id="currentEducationalStatus" name="currentEducationalStatus" /></div>
  <div className="field full"><label htmlFor="digitalLiteracyLevel">Digital literacy level (optional)</label><select id="digitalLiteracyLevel" name="digitalLiteracyLevel"><option value="">Select level</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></div>
  <div className="field"><label htmlFor="password">Password</label><input id="password" name="password" type="password" minLength={10} required /></div>
  <div className="field"><label htmlFor="passwordConfirmation">Confirm password</label><input id="passwordConfirmation" name="passwordConfirmation" type="password" minLength={10} required /></div>
  <div className="field full"><label><input type="checkbox" name="privacyConsent" required /> I have read and agree to the <a href="/privacy">Tumbuleke Academy privacy notice</a>. Registration is currently limited to adults aged 18 and over.</label></div>
  </div><div className="form-actions"><a className="btn secondary" href="/login">Sign in</a><button className="btn" disabled={pending}>{pending ? "Creating..." : "Create account"}</button></div></form>;
}
