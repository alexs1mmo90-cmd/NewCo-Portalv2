import { NextRequest, NextResponse } from 'next/server'

const COMMERCE_CLOUD_BASE_URL = process.env.COMMERCE_CLOUD_BASE_URL

export async function GET(request: NextRequest) {
  try {
    // This endpoint doesn't require authentication and lists available base sites
    const response = await fetch(`${COMMERCE_CLOUD_BASE_URL}/occ/v2/basesites`, {
      headers: {
        'Accept': 'application/json'
      }
    })

    const data = await response.json()
    
    return NextResponse.json({
      status: response.status,
      baseUrl: COMMERCE_CLOUD_BASE_URL,
      baseSites: data
    })
  } catch (error) {
    return NextResponse.json({
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
