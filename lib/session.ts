import { serialize, parse } from 'cookie'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export interface AuthTokens {
  access_token: string
  refresh_token: string
  expires_in: number
  token_type: string
}

/**
 * Set authentication cookies with tokens from SAP Commerce Cloud
 */
export function setAuthCookies(response: NextResponse, tokens: AuthTokens): NextResponse {
  const isProduction = process.env.NODE_ENV === 'production'

  // Access token cookie
  response.cookies.set('access_token', tokens.access_token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    maxAge: tokens.expires_in,
    path: '/'
  })

  // Refresh token cookie (30 days)
  response.cookies.set('refresh_token', tokens.refresh_token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    maxAge: 30 * 24 * 60 * 60,
    path: '/'
  })

  // Token expiry for client-side awareness (not sensitive)
  response.cookies.set('token_expires_at', String(Date.now() + tokens.expires_in * 1000), {
    httpOnly: false,
    secure: isProduction,
    sameSite: 'lax',
    maxAge: tokens.expires_in,
    path: '/'
  })

  return response
}

/**
 * Get authentication tokens from request cookies
 */
export function getAuthTokens(request: NextRequest): { accessToken?: string; refreshToken?: string } {
  return {
    accessToken: request.cookies.get('access_token')?.value,
    refreshToken: request.cookies.get('refresh_token')?.value
  }
}

/**
 * Clear authentication cookies (logout)
 */
export function clearAuthCookies(response: NextResponse): NextResponse {
  response.cookies.set('access_token', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 0,
    path: '/'
  })

  response.cookies.set('refresh_token', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 0,
    path: '/'
  })

  response.cookies.set('token_expires_at', '', {
    httpOnly: false,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 0,
    path: '/'
  })

  return response
}

/**
 * Parse cookies from cookie header string
 */
export function parseCookies(cookieHeader: string | null): Record<string, string> {
  if (!cookieHeader) return {}
  const parsed = parse(cookieHeader)
  const result: Record<string, string> = {}
  for (const [key, value] of Object.entries(parsed)) {
    if (value !== undefined) {
      result[key] = value
    }
  }
  return result
}
