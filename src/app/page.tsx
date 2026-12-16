import Link from "next/link";

export default function Home() {
  return <main className="shell"><header className="site-header"><Link className="brand" href="/"><span className="brand-mark">TA</span><span>Tumbuleke Academy</span></Link><div className="header-actions"><Link className="btn secondary" href="/login">Sign in</Link><Link className="btn" href="/register">Register</Link></div></header><section className="hero"><div><span className="badge">Learning without limits</span><h1>Build skills that move you forward.</h1><p>Discover practical courses, track your progress and learn at a pace that works for you.</p><Link className="btn" href="/register">Start learning</Link></div><div className="hero-panel"><h2>One place for your learning journey</h2><p>Manage your profile, enrol in courses and monitor your achievements from a personal dashboard.</p><div className="progress"><span style={{ width:"68%" }}/></div></div></section></main>;
}
