import { NextResponse, type NextRequest } from "next/server";
import { TRAVELER_COOKIE } from "@/lib/constants";

/**
 * Silently establish an anonymous traveler identity on first visit.
 * Cookies can't be set during Server Component render in Next 15, so we mint
 * the httpOnly `wf_traveler` uuid here, in middleware, where it's allowed.
 */
export function middleware(req: NextRequest) {
  const res = NextResponse.next();
  if (!req.cookies.get(TRAVELER_COOKIE)) {
    res.cookies.set(TRAVELER_COOKIE, crypto.randomUUID(), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      secure: process.env.NODE_ENV === "production",
    });
  }
  return res;
}

export const config = {
  // Run on all routes except static assets and API internals.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|svg)).*)"],
};
