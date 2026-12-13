import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, verifyAdminJwt } from "@/lib/auth";

/** Keeps signed-out visitors, and expired or forged tokens, out of the admin pages. */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin/login") return NextResponse.next();

  const token = request.cookies.get(ADMIN_COOKIE)?.value;
  if (token && verifyAdminJwt(token)) return NextResponse.next();

  return NextResponse.redirect(new URL("/admin/login", request.url));
}

export const config = {
  matcher: ["/admin/:path*"],
};
