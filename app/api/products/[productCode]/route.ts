import { NextRequest, NextResponse } from 'next/server'

const COMMERCE_CLOUD_BASE_URL = process.env.COMMERCE_CLOUD_BASE_URL
const BASE_SITE = process.env.COMMERCE_CLOUD_BASE_SITE || 'powertools-spa'

type RouteContext = { params: Promise<{ productCode: string }> }

export async function GET(request: NextRequest, context: RouteContext) {
  const accessToken = request.cookies.get('access_token')?.value

  if (!accessToken) {
    return NextResponse.json(
      { error: 'No access token - please sign in' },
      { status: 401 }
    )
  }

  try {
    const { productCode } = await context.params
    
    // Fetch product details from SAP Commerce Cloud
    const url = new URL(`/occ/v2/${BASE_SITE}/products/${encodeURIComponent(productCode)}`, COMMERCE_CLOUD_BASE_URL)
    url.searchParams.set('fields', 'FULL')

    console.log(`[Products API] Fetching product: ${url.toString()}`)

    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Accept': 'application/json'
      }
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('[Products API] Error:', response.status, errorText)
      return NextResponse.json(
        { error: `Product not found: ${productCode}`, details: errorText },
        { status: response.status }
      )
    }

    const sapProduct = await response.json()
    
    // Get primary image
    const primaryImage = sapProduct.images?.find((img: any) => img.format === 'product') 
      || sapProduct.images?.find((img: any) => img.imageType === 'PRIMARY')
      || sapProduct.images?.[0]

    // Get all images for gallery
    const allImages = sapProduct.images?.map((img: any) => ({
      url: img.url?.startsWith('http') ? img.url : `${COMMERCE_CLOUD_BASE_URL}${img.url}`,
      format: img.format,
      type: img.imageType,
      altText: img.altText || sapProduct.name
    })) || []

    const stockStatus = sapProduct.stock?.stockLevelStatus?.toLowerCase() || 'instock'
    let availability: 'in-stock' | 'low-stock' | 'out-of-stock' = 'in-stock'
    
    if (stockStatus === 'outofstock') {
      availability = 'out-of-stock'
    } else if (stockStatus === 'lowstock') {
      availability = 'low-stock'
    }

    // Transform product
    const product = {
      id: sapProduct.code,
      code: sapProduct.code,
      name: sapProduct.name || 'Unnamed Product',
      summary: sapProduct.summary || '',
      description: sapProduct.description || '',
      price: sapProduct.price?.value || 0,
      formattedPrice: sapProduct.price?.formattedValue || '$0.00',
      currency: sapProduct.price?.currencyIso || 'USD',
      image: primaryImage?.url 
        ? (primaryImage.url.startsWith('http') ? primaryImage.url : `${COMMERCE_CLOUD_BASE_URL}${primaryImage.url}`)
        : '/placeholder.svg',
      images: allImages,
      stock: sapProduct.stock?.stockLevel || 0,
      stockStatus: sapProduct.stock?.stockLevelStatus || 'inStock',
      availability,
      rating: sapProduct.averageRating || 0,
      reviewCount: sapProduct.numberOfReviews || 0,
      categories: sapProduct.categories?.map((cat: any) => ({
        code: cat.code,
        name: cat.name
      })) || [],
      brand: sapProduct.manufacturer || 'Unknown',
      sku: sapProduct.code,
      multidimensional: sapProduct.multidimensional || false,
      // Additional details
      purchasable: sapProduct.purchasable !== false,
      volumePrices: sapProduct.volumePrices || [],
      classifications: sapProduct.classifications || [],
      potentialPromotions: sapProduct.potentialPromotions || []
    }

    return NextResponse.json(product)

  } catch (error) {
    console.error('[Products API] Error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch product', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
