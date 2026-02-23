import { NextRequest, NextResponse } from 'next/server'

const COMMERCE_CLOUD_BASE_URL = process.env.COMMERCE_CLOUD_BASE_URL
const BASE_SITE = process.env.COMMERCE_CLOUD_BASE_SITE || 'powertools-spa'

type RouteContext = {
  params: Promise<{ orderId: string; invoiceId: string }>
}

export async function GET(request: NextRequest, context: RouteContext) {
  const accessToken = request.cookies.get('access_token')?.value

  if (!accessToken) {
    return NextResponse.json(
      { error: 'No access token - please sign in' },
      { status: 401 }
    )
  }

  try {
    const { orderId, invoiceId } = await context.params
    
    // Get query parameters
    const externalSystemId = request.nextUrl.searchParams.get('externalSystemId') || 'S4SALES'
    const lang = request.nextUrl.searchParams.get('lang') || 'en'
    const curr = request.nextUrl.searchParams.get('curr') || 'EUR'

    // Build the invoice download URL
    const url = new URL(
      `/occ/v2/${BASE_SITE}/users/current/orders/${orderId}/invoices/${invoiceId}/download`,
      COMMERCE_CLOUD_BASE_URL
    )
    url.searchParams.append('externalSystemId', externalSystemId)
    url.searchParams.append('lang', lang)
    url.searchParams.append('curr', curr)

    console.log(`[Invoice Download] Fetching: ${url.toString()}`)

    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Accept': 'application/pdf, application/octet-stream, */*'
      }
    })

    console.log(`[Invoice Download] Response: ${response.status} ${response.statusText}`)

    if (!response.ok) {
      // Try to parse error response
      const contentType = response.headers.get('content-type')
      if (contentType?.includes('application/json')) {
        const errorData = await response.json()
        console.error('[Invoice Download] Error:', errorData)
        return NextResponse.json(
          { 
            error: errorData.errors?.[0]?.message || 'Failed to download invoice',
            details: errorData 
          },
          { status: response.status }
        )
      }
      
      return NextResponse.json(
        { error: `Failed to download invoice: ${response.statusText}` },
        { status: response.status }
      )
    }

    // Get the binary content
    const blob = await response.blob()
    const arrayBuffer = await blob.arrayBuffer()

    // Determine content type and filename
    const contentType = response.headers.get('content-type') || 'application/pdf'
    const contentDisposition = response.headers.get('content-disposition')
    
    // Extract filename from content-disposition or generate one
    let filename = `invoice-${invoiceId}.pdf`
    if (contentDisposition) {
      const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/)
      if (filenameMatch && filenameMatch[1]) {
        filename = filenameMatch[1].replace(/['"]/g, '')
      }
    }

    console.log(`[Invoice Download] Success: ${filename}, ${blob.size} bytes`)

    // Return the binary response with appropriate headers
    return new NextResponse(arrayBuffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length': blob.size.toString()
      }
    })

  } catch (error) {
    console.error('[Invoice Download] Error:', error)
    return NextResponse.json(
      { 
        error: 'Failed to download invoice',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
