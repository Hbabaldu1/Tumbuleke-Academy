import { NextRequest, NextResponse } from "next/server";

const protectedPrefixes = ["/dashboard", "/onboarding", "/admin"];
const privatePrefixes = [
  ...protectedPrefixes,
  "/profile",
  "/tutor",
  "/courses",
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/verify-phone",
  "/api/tutor",
];

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isPrivate = privatePrefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
  const isProtected = protectedPrefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));

  if (isProtected) {
    const token = request.cookies.get("tumbuleke_session")?.value;
    if (!token) {
      const login = new URL("/login", request.url);
      login.searchParams.set("next", pathname);
      const response = NextResponse.redirect(login);
      response.headers.set("X-Robots-Tag", "noindex, nofollow");
      return response;
    }
  }

  const response = NextResponse.next();
  if (isPrivate) response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  return response;
}

export const config = {
  matcher: [
    "/dashboard/:path*", "/onboarding/:path*", "/admin/:path*", "/profile/:path*",
    "/tutor/:path*", "/courses/:path*", "/login", "/register", "/forgot-password",
    "/reset-password", "/verify-phone", "/api/tutor/:path*",
  ],
};
