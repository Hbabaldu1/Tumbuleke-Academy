import type { Metadata } from "next";
// @ts-expect-error CSS side-effect import has no type declaration in this setup
import "./globals.css";

export const metadata: Metadata = {
  title: "Tumbuleke Academy",
  description: "Student learning and academic management platform",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
