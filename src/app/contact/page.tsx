import Link from "next/link";
import type { Metadata } from "next";
import { createMetadata } from "@/lib/seo";

export const metadata: Metadata = createMetadata({ title: "Contact Tumbuleke Academy", description: "Find out how to contact Tumbuleke Academy for account, course and learning-platform enquiries.", path: "/contact" });

export default function ContactPage() {
  return <main className="shell"><header className="site-header"><Link className="brand" href="/"><span className="brand-mark">TA</span><span>Tumbuleke Academy</span></Link><Link className="btn" href="/learn">Explore courses</Link></header><article className="content"><h1>Contact Tumbuleke Academy</h1><p>For questions about registration, course availability or access to your learning account, use the contact channel provided by the Academy administrator.</p><p>For account security, do not send passwords, verification codes or private AI Tutor conversations in an unsecured message.</p><p>Course information is available in the <Link href="/learn">public course catalogue</Link>. You can also review the <Link href="/faq">frequently asked questions</Link>.</p></article></main>;
}
