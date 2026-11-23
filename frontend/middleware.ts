import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ROLE_COOKIE = "pusbanglin_role";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const role = request.cookies.get(ROLE_COOKIE)?.value ?? "";

  const isLoggedIn = role !== "";

  // ── Jika sudah login & membuka halaman auth, redirect ke halaman yang sesuai ──
  if (pathname === "/auth/login" || pathname === "/auth/register") {
    if (isLoggedIn) {
      return NextResponse.redirect(
        new URL(role === "admin" ? "/dashboard" : "/Homepage/Profile", request.url)
      );
    }
  }

  // ── Jika belum login & mencoba akses area protected, redirect ke login ──
  const isProtected =
    pathname.startsWith("/dashboard") || pathname.startsWith("/Homepage");

  if (isProtected && !isLoggedIn) {
    const loginUrl = new URL("/auth/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  // ── Cegah user biasa masuk ke /dashboard ──
  if (pathname.startsWith("/dashboard") && role !== "admin") {
    return NextResponse.redirect(new URL("/Homepage/Profile", request.url));
  }

  // ── Cegah admin masuk ke /Homepage ──
  if (pathname.startsWith("/Homepage") && role === "admin") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/Homepage/:path*",
    "/auth/login",
    "/auth/register",
  ],
};
