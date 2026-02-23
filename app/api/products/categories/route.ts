import { NextRequest, NextResponse } from 'next/server'

const COMMERCE_CLOUD_BASE_URL = process.env.COMMERCE_CLOUD_BASE_URL
const BASE_SITE = process.env.COMMERCE_CLOUD_BASE_SITE || 'powertools-spa'

export async function GET(request: NextRequest) {
  const accessToken = request.cookies.get('access_token')?.value

  if (!accessToken) {
    return NextResponse.json(
      { error: 'No access token - please sign in' },
      { status: 401 }
    )
  }

  try {
    // Fetch categories from product search facets
    // This gives us the categories that actually have products
    const url = new URL(`/occ/v2/${BASE_SITE}/products/search`, COMMERCE_CLOUD_BASE_URL)
    url.searchParams.set('query', '*')  // All products
    url.searchParams.set('pageSize', '0')  // Don't need actual products
    url.searchParams.set('fields', 'facets')

    console.log(`[Categories API] Fetching: ${url.toString()}`)

    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Accept': 'application/json'
      }
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('[Categories API] Error:', response.status, errorText)
      return NextResponse.json(
        { error: `Commerce Cloud error: ${response.statusText}` },
        { status: response.status }
      )
    }

    const data = await response.json()
    
    // Extract category facet
    const categoryFacet = data.facets?.find((f: any) => f.code === 'category')
    const brandFacet = data.facets?.find((f: any) => f.code === 'manufacturer' || f.code === 'brand')
    const priceFacet = data.facets?.find((f: any) => f.code === 'price')

    const categories = categoryFacet?.values?.map((v: any) => ({
      code: v.code,
      name: v.name,
      count: v.count
    })) || []

    const brands = brandFacet?.values?.map((v: any) => ({
      code: v.code,
      name: v.name,
      count: v.count
    })) || []

    const priceRanges = priceFacet?.values?.map((v: any) => ({
      code: v.code,
      name: v.name,
      count: v.count
    })) || []

    return NextResponse.json({
      categories,
      brands,
      priceRanges,
      allFacets: data.facets?.map((f: any) => ({
        code: f.code,
        name: f.name,
        values: f.values?.map((v: any) => ({
          code: v.code,
          name: v.name,
          count: v.count
        })) || []
      })) || []
    })

  } catch (error) {
    console.error('[Categories API] Error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch categories', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
