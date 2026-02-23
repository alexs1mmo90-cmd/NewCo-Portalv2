import { NextRequest, NextResponse } from 'next/server'
import { clearAuthCookies } from '@/lib/session'

export async function POST(request: NextRequest) {
  const response = NextResponse.json({ success: true })
  clearAuthCookies(response)
  return response
}

export async function GET(request: NextRequest) {
  const response = NextResponse.redirect(new URL('/auth/signin', request.url))
  clearAuthCookies(response)
  return response
}
