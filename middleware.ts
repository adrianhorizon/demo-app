import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  // Get the pathname of the request (e.g. /, /dashboard, /welcome)
  const pathname = request.nextUrl.pathname

  // If the user is trying to access the welcome page, allow it
  if (pathname === '/welcome') {
    return NextResponse.next()
  }

  // If the user is trying to access the verify-email page, allow it
  if (pathname === '/verify-email') {
    return NextResponse.next()
  }

  // If the user is trying to access the dashboard, allow it
  if (pathname === '/dashboard') {
    return NextResponse.next()
  }

  // If the user is trying to access the projects page, allow it
  if (pathname.startsWith('/projects')) {
    return NextResponse.next()
  }

  // If the user is trying to access the settings page, allow it
  if (pathname === '/settings') {
    return NextResponse.next()
  }

  // For all other routes, continue normally
  return NextResponse.next()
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
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}
