import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Public paths that don't require authentication
const publicPaths = [
  '/auth/signin',
  '/auth/error',
  '/api/auth/login',
  '/api/auth/logout',
  '/api/auth/refresh',
]

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Allow public paths
  const isPublicPath = publicPaths.some((path) => pathname.startsWith(path))
  if (isPublicPath) {
    return NextResponse.next()
  }

  // Check for access token in cookies
  const accessToken = request.cookies.get('access_token')?.value

  // If no token and trying to access protected route, redirect to sign in
  if (!accessToken) {
    const signInUrl = new URL('/auth/signin', request.url)
    signInUrl.searchParams.set('callbackUrl', pathname)
    return NextResponse.redirect(signInUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder assets
     */
    '/((?!_next/static|_next/image|favicon.ico|icon|apple-icon|products|.*\\.png$|.*\\.svg$|.*\\.ico$).*)',
  ],
}
