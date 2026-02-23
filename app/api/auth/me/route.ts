import { NextRequest, NextResponse } from 'next/server'

const COMMERCE_CLOUD_BASE_URL = process.env.COMMERCE_CLOUD_BASE_URL
const BASE_SITE = process.env.COMMERCE_CLOUD_BASE_SITE || 'powertools-spa'

export async function GET(request: NextRequest) {
  try {
    const accessToken = request.cookies.get('access_token')?.value

    if (!accessToken) {
      return NextResponse.json({ 
        error: 'No access token found',
        authenticated: false 
      }, { status: 401 })
    }

    // Log debugging info
    console.log('=== User Profile Debug ===')
    console.log('Token (first 50 chars):', accessToken.substring(0, 50) + '...')
    console.log('Base URL:', COMMERCE_CLOUD_BASE_URL)
    console.log('Base Site:', BASE_SITE)

    const apiUrl = `${COMMERCE_CLOUD_BASE_URL}/occ/v2/${BASE_SITE}/users/current`
    console.log('Full API URL:', apiUrl)

    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    })

    console.log('Response status:', response.status)
    console.log('Response status text:', response.statusText)

    const responseText = await response.text()
    console.log('Response body:', responseText)

    if (!response.ok) {
      return NextResponse.json({
        error: `User fetch failed: ${response.statusText}`,
        status: response.status,
        details: responseText,
        debug: {
          url: apiUrl,
          baseSite: BASE_SITE,
          tokenPrefix: accessToken.substring(0, 20) + '...'
        }
      }, { status: response.status })
    }

    // Parse the response
    const userData = JSON.parse(responseText)

    return NextResponse.json({
      success: true,
      user: userData,
      debug: {
        url: apiUrl,
        baseSite: BASE_SITE
      }
    })
  } catch (error) {
    console.error('User API error:', error)
    return NextResponse.json({
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
