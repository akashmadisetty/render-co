import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/request';

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Define paths that are public (don't require authentication)
  const isPublicPath = path === '/login' || path === '/';

  // Get the authenticated cookie
  const isAuthenticated = request.cookies.get('authenticated')?.value === 'true';

  // If it's not a public path and the user is not authenticated, redirect to login
  if (!isPublicPath && !isAuthenticated) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // If the user is authenticated and tries to access the login page, redirect to home or upload
  if (path === '/login' && isAuthenticated) {
    return NextResponse.redirect(new URL('/upload', request.url));
  }

  return NextResponse.next();
}

// See "Matching Paths" below to learn more
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
