import Link from "next/link";
import { pageMetadata, siteName } from "@/lib/seo";

export const metadata = pageMetadata("Contact Tumbuleke Academy", "Find out how to contact Tumbuleke Academy for assistance with learning and accounts.", "/contact");

export default function ContactPage() {
  return <main className="shell"><header className="site-header"><Link className="brand" href="/">{siteName}</Link><Link href="/courses">Courses</Link></header><article className="content"><h1>Contact Tumbuleke Academy</h1><p>For help with registration, account access, course enrolment or learning support, sign in and contact an Academy administrator through the available support channels.</p><p>If you cannot access your account, use the account recovery options on the sign-in page.</p><Link className="btn" href="/login">Sign in for support</Link></article></main>;
}
