import { NextRequest, NextResponse } from 'next/server'

const COMMERCE_CLOUD_BASE_URL = process.env.COMMERCE_CLOUD_BASE_URL
const BASE_SITE = process.env.COMMERCE_CLOUD_BASE_SITE || 'powertools-spa'

type RouteContext = { params: Promise<{ path: string[] }> }

async function handleCommerceRequest(
  request: NextRequest,
  context: RouteContext
) {
  const accessToken = request.cookies.get('access_token')?.value

  if (!accessToken) {
    return NextResponse.json(
      { error: 'No access token - please sign in' },
      { status: 401 }
    )
  }

  try {
    // Await params in Next.js 16+
    const { path: pathSegments } = await context.params
    const path = pathSegments.join('/')
    const url = new URL(`/occ/v2/${BASE_SITE}/${path}`, COMMERCE_CLOUD_BASE_URL)

    // Forward query parameters
    request.nextUrl.searchParams.forEach((value, key) => {
      url.searchParams.append(key, value)
    })

    // Debug logging
    console.log(`[Commerce API] ${request.method} ${url.toString()}`)

    const fetchOptions: RequestInit = {
      method: request.method,
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    }

    // Add body for non-GET requests
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      const body = await request.text()
      if (body) {
        fetchOptions.body = body
      }
    }

    const response = await fetch(url.toString(), fetchOptions)
    
    console.log(`[Commerce API] Response: ${response.status} ${response.statusText}`)

    // Get response as text first to enable logging
    const responseText = await response.text()

    // Handle non-JSON responses
    const contentType = response.headers.get('content-type')
    if (!contentType?.includes('application/json')) {
      console.log(`[Commerce API] Non-JSON response:`, responseText.substring(0, 200))
      return new NextResponse(responseText, {
        status: response.status,
        headers: {
          'Content-Type': contentType || 'text/plain'
        }
      })
    }

    // Parse JSON
    let data
    try {
      data = JSON.parse(responseText)
    } catch (parseError) {
      console.error('[Commerce API] JSON parse error:', responseText.substring(0, 500))
      return NextResponse.json(
        { error: 'Invalid JSON response from Commerce Cloud', details: responseText.substring(0, 200) },
        { status: 502 }
      )
    }

    if (!response.ok) {
      console.error('[Commerce API] Error response:', JSON.stringify(data, null, 2))
      return NextResponse.json(
        { error: data.errors?.[0]?.message || response.statusText, details: data },
        { status: response.status }
      )
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error('[Commerce API] Proxy error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

export async function GET(
  req: NextRequest,
  context: RouteContext
) {
  return handleCommerceRequest(req, context)
}

export async function POST(
  req: NextRequest,
  context: RouteContext
) {
  return handleCommerceRequest(req, context)
}

export async function PUT(
  req: NextRequest,
  context: RouteContext
) {
  return handleCommerceRequest(req, context)
}

export async function PATCH(
  req: NextRequest,
  context: RouteContext
) {
  return handleCommerceRequest(req, context)
}

export async function DELETE(
  req: NextRequest,
  context: RouteContext
) {
  return handleCommerceRequest(req, context)
}
