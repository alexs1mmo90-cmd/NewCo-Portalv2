import { NextRequest, NextResponse } from 'next/server'
import { getAuthService } from '@/lib/commerce-auth'
import { setAuthCookies, getAuthTokens } from '@/lib/session'

export async function POST(request: NextRequest) {
  try {
    const { refreshToken } = getAuthTokens(request)

    if (!refreshToken) {
      return NextResponse.json(
        { error: 'No refresh token available' },
        { status: 401 }
      )
    }

    const authService = getAuthService()
    const tokenData = await authService.refreshToken(refreshToken)

    const response = NextResponse.json({
      success: true,
      expiresIn: tokenData.expires_in
    })

    setAuthCookies(response, tokenData)

    return response
  } catch (error) {
    console.error('Token refresh error:', error)
    return NextResponse.json(
      { error: 'Token refresh failed' },
      { status: 401 }
    )
  }
}
