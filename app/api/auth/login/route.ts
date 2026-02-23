import { NextRequest, NextResponse } from 'next/server'
import { getAuthService } from '@/lib/commerce-auth'
import { setAuthCookies } from '@/lib/session'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { username, password } = body

    if (!username || !password) {
      return NextResponse.json(
        { error: 'Username and password are required' },
        { status: 400 }
      )
    }

    const authService = getAuthService()
    const tokenData = await authService.authenticate(username, password)

    // Create response with success message
    const response = NextResponse.json({
      success: true,
      expiresIn: tokenData.expires_in
    })

    // Set secure HTTP-only cookies with tokens
    setAuthCookies(response, tokenData)

    return response
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Authentication failed' },
      { status: 401 }
    )
  }
}
