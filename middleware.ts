import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

// Routes that require authentication
const protectedRoutes = ["/admin", "/profile", "/bookings", "/trips"];

// Routes that require admin role
const adminRoutes = ["/admin"];

// Routes that are public (no auth required)
const publicRoutes = [
  // "/",
  "/auth/login",
  "/auth/forgot-password",
  "/auth/reset-password",
];

// Route permission requirements
// Note: Since middleware can't easily check permissions without API calls,
// these are used for documentation and can be checked by components
const routePermissions: Record<string, string[]> = {
  "/admin": ["analytics:read"], // At least analytics read to access admin
  "/admin/users": ["user:read"],
  "/admin/permissions": ["permission:read"],
  "/admin/locations": ["location:read"],
  "/admin/routes": ["route:read"],
  "/admin/drivers": ["driver:read"],
  "/admin/trips": ["trip:read"],
  "/admin/bookings": ["booking:read"],
  "/admin/payments": ["payment:read"],
  "/admin/notifications": ["notification:read"],
  "/admin/analytics": ["analytics:read"],
};

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip middleware for static files, API routes, and Next.js internals
  if (
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/api/") ||
    pathname.includes(".") ||
    pathname.startsWith("/favicon.ico")
  ) {
    return NextResponse.next();
  }

  // Allow access to public routes without checking authentication
  if (publicRoutes.some((route) => pathname.startsWith(route))) {
    return NextResponse.next();
  }

  // Authentication for protected routes is now handled by ServerProtectedLayout components
  // This middleware only handles the root path redirects and allows all other routes through

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};
