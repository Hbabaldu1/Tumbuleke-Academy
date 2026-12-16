import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const protectedPrefixes = ["/dashboard", "/onboarding", "/admin"];

export async function middleware(request: NextRequest) {
  const isProtected = protectedPrefixes.some((prefix) => request.nextUrl.pathname.startsWith(prefix));
  if (!isProtected) return NextResponse.next();
  const token = request.cookies.get("tumbuleke_session")?.value;
  if (!token) {
    const login = new URL("/login", request.url);
    login.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(login);
  }
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) return NextResponse.redirect(new URL("/login", request.url));
  try {
    await jwtVerify(token, new TextEncoder().encode(secret));
    return NextResponse.next();
  } catch {
    return NextResponse.redirect(new URL("/login", request.url));
  }
}

export const config = { matcher: ["/dashboard/:path*", "/onboarding/:path*", "/admin/:path*"] };
