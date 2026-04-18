import { NextRequest, NextResponse } from "next/server";

// Routes that require authentication
const PROTECTED = ["/dashboard", "/orders", "/cart", "/lists", "/admin"];
// Routes only for unauthenticated users
const AUTH_ROUTES = ["/auth/login", "/auth/register"];
// Admin-only routes
const ADMIN_ROUTES = ["/admin"];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Read auth state from cookie (set by client after login)
  const authCookie = req.cookies.get("excede-auth");
  let isAuthenticated = false;
  let userRole = "customer";

  if (authCookie?.value) {
    try {
      const parsed = JSON.parse(authCookie.value);
      isAuthenticated = parsed.state?.isAuthenticated ?? false;
      userRole = parsed.state?.user?.role ?? "customer";
    } catch { /* invalid cookie */ }
  }

  // Redirect unauthenticated users away from protected routes
  if (PROTECTED.some((p) => pathname.startsWith(p)) && !isAuthenticated) {
    return NextResponse.redirect(
      new URL(`/auth/login?redirect=${encodeURIComponent(pathname)}`, req.url)
    );
  }

  // Redirect authenticated users away from auth pages
  if (AUTH_ROUTES.some((p) => pathname.startsWith(p)) && isAuthenticated) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  // Restrict admin routes
  if (ADMIN_ROUTES.some((p) => pathname.startsWith(p)) && userRole === "customer") {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api/health).*)",
  ],
};
