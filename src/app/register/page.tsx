import RegisterForm from "./register-form";

export default function RegisterPage() {
  return <main className="auth-layout"><aside className="auth-aside"><span className="badge">Tumbuleke Academy</span><h1>Start a learning journey that is yours.</h1><p>Create an account with your phone number. An email address is optional.</p></aside><section className="auth-panel"><RegisterForm /></section></main>;
}
