import { NextRequest, NextResponse } from 'next/server'

const COMMERCE_CLOUD_BASE_URL = process.env.COMMERCE_CLOUD_BASE_URL
const BASE_SITE = process.env.COMMERCE_CLOUD_BASE_SITE || 'powertools-spa'

// SAP Commerce Cloud Product Types
interface SAPProduct {
  code: string
  name: string
  summary?: string
  description?: string
  price?: {
    currencyIso: string
    value: number
    formattedValue: string
  }
  images?: Array<{
    imageType: string
    format: string
    url: string
    altText?: string
  }>
  stock?: {
    stockLevelStatus: string
    stockLevel?: number
  }
  averageRating?: number
  numberOfReviews?: number
  categories?: Array<{
    code: string
    name: string
  }>
  manufacturer?: string
  multidimensional?: boolean
}

interface SAPProductSearchResponse {
  type: string
  currentQuery: {
    query: { value: string }
    url: string
  }
  freeTextSearch: string
  pagination: {
    currentPage: number
    pageSize: number
    sort: string
    totalPages: number
    totalResults: number
  }
  products: SAPProduct[]
  facets?: Array<{
    code?: string
    name: string
    multiSelect?: boolean
    visible?: boolean
    values: Array<{
      code?: string
      count: number
      name: string
      selected: boolean
      query?: { 
        query: { value: string }
        url: string 
      }
    }>
  }>
  sorts: Array<{
    code: string
    name: string
    selected: boolean
  }>
  breadcrumbs?: Array<{
    facetCode: string
    facetName: string
    facetValueCode: string
    facetValueName: string
    removeQuery?: {
      query: { value: string }
      url: string
    }
  }>
}

// Transform SAP product to our portal format
function transformProduct(sapProduct: SAPProduct) {
  const primaryImage = sapProduct.images?.find(img => img.format === 'product') 
    || sapProduct.images?.find(img => img.imageType === 'PRIMARY')
    || sapProduct.images?.[0]

  const stockStatus = sapProduct.stock?.stockLevelStatus?.toLowerCase() || 'instock'
  let availability: 'in-stock' | 'low-stock' | 'out-of-stock' = 'in-stock'
  
  if (stockStatus === 'outofstock') {
    availability = 'out-of-stock'
  } else if (stockStatus === 'lowstock') {
    availability = 'low-stock'
  }

  return {
    id: sapProduct.code,
    code: sapProduct.code,
    name: sapProduct.name || 'Unnamed Product',
    description: sapProduct.summary || sapProduct.description || '',
    price: sapProduct.price?.value || 0,
    formattedPrice: sapProduct.price?.formattedValue || '$0.00',
    currency: sapProduct.price?.currencyIso || 'USD',
    image: primaryImage?.url 
      ? (primaryImage.url.startsWith('http') ? primaryImage.url : `${COMMERCE_CLOUD_BASE_URL}${primaryImage.url}`)
      : '/placeholder.svg',
    stock: sapProduct.stock?.stockLevel || 0,
    availability,
    rating: sapProduct.averageRating || 0,
    reviewCount: sapProduct.numberOfReviews || 0,
    category: sapProduct.categories?.[0]?.name || 'Uncategorized',
    categoryCode: sapProduct.categories?.[0]?.code || '',
    brand: sapProduct.manufacturer || 'Unknown',
    multidimensional: sapProduct.multidimensional || false
  }
}

export async function GET(request: NextRequest) {
  const accessToken = request.cookies.get('access_token')?.value

  if (!accessToken) {
    return NextResponse.json(
      { error: 'No access token - please sign in' },
      { status: 401 }
    )
  }

  try {
    // Get query parameters
    const searchParams = request.nextUrl.searchParams
    const page = searchParams.get('page') || '0'
    const pageSize = searchParams.get('pageSize') || '12'
    const sort = searchParams.get('sort') || 'relevance'
    const searchText = searchParams.get('searchText') || ''
    
    // Get the full SAP query string - this uses SAP's format:
    // :sort:facetCode:facetValue:facetCode:facetValue...
    // e.g., :relevance:category:patio-and-outdoor:price:$50-$199.99
    let query = searchParams.get('query') || ''
    
    // If no query provided, build a default one with just the sort
    if (!query) {
      query = searchText ? `${searchText}:${sort}` : `:${sort}`
    }
    
    // Build SAP Commerce Cloud search URL
    const url = new URL(`/occ/v2/${BASE_SITE}/products/search`, COMMERCE_CLOUD_BASE_URL)
    
    // URLSearchParams will properly encode the query for SAP
    url.searchParams.set('query', query)
    url.searchParams.set('currentPage', page)
    url.searchParams.set('pageSize', pageSize)
    url.searchParams.set('fields', 'products(code,name,summary,configurable,configuratorType,multidimensional,price(FULL),images(DEFAULT),stock(FULL),averageRating,variantOptions),facets,breadcrumbs,pagination(DEFAULT),sorts(DEFAULT),freeTextSearch,currentQuery')

    console.log(`[Products API] Fetching: ${url.toString()}`)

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
        { error: `Commerce Cloud error: ${response.statusText}`, details: errorText },
        { status: response.status }
      )
    }

    const data: SAPProductSearchResponse = await response.json()
    
    console.log(`[Products API] Found ${data.pagination?.totalResults || 0} products`)
    console.log(`[Products API] Current query: ${data.currentQuery?.query?.value}`)

    // Transform products to our format
    const products = data.products?.map(transformProduct) || []

    // Helper to safely decode SAP query strings
    // SAP returns query values with URL-encoded characters (e.g., %2450 for $50)
    // We decode them so standard URL encoding works correctly when passed back
    const decodeQuery = (q: string | undefined): string => {
      if (!q) return ''
      try {
        return decodeURIComponent(q)
      } catch {
        return q // If decoding fails, return as-is
      }
    }

    // Extract facets for filtering - decode SAP's query strings
    const facets = data.facets?.filter(f => f.visible !== false).map(facet => {
      const facetCode = facet.code || facet.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      return {
        code: facetCode,
        name: facet.name,
        multiSelect: facet.multiSelect ?? true,
        values: facet.values.map((v, idx) => ({
          // Generate an ID for the value
          id: `${facetCode}-${idx}`,
          name: v.name,
          count: v.count,
          selected: v.selected,
          // The query to apply when clicking this facet value (decoded)
          query: decodeQuery(v.query?.query?.value)
        }))
      };
    }) || []

    // Extract breadcrumbs (applied filters) with their remove queries (decoded)
    const appliedFilters = data.breadcrumbs?.map(b => ({
      facetCode: b.facetCode,
      facetName: b.facetName,
      valueCode: b.facetValueCode,
      valueName: b.facetValueName,
      removeQuery: decodeQuery(b.removeQuery?.query?.value)
    })) || []

    return NextResponse.json({
      products,
      pagination: {
        currentPage: data.pagination?.currentPage || 0,
        pageSize: data.pagination?.pageSize || 12,
        totalPages: data.pagination?.totalPages || 0,
        totalResults: data.pagination?.totalResults || 0
      },
      facets,
      appliedFilters,
      currentQuery: decodeQuery(data.currentQuery?.query?.value),
      sorts: data.sorts?.map(s => ({
        code: s.code,
        name: s.name,
        selected: s.selected
      })) || []
    })

  } catch (error) {
    console.error('[Products API] Error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch products', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
