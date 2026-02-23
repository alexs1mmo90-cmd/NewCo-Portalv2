// Product types for the portal
// Transformed from SAP Commerce Cloud OCC API format

export interface Product {
  id: string
  code: string
  name: string
  description: string
  price: number
  formattedPrice: string
  currency: string
  image: string
  stock: number
  availability: 'in-stock' | 'low-stock' | 'out-of-stock'
  rating: number
  reviewCount: number
  category: string
  categoryCode: string
  brand: string
  multidimensional: boolean
}

export interface ProductDetail extends Product {
  summary: string
  images: ProductImage[]
  stockStatus: string
  categories: Category[]
  sku: string
  purchasable: boolean
  volumePrices: VolumePrice[]
  classifications: Classification[]
  potentialPromotions: Promotion[]
}

export interface ProductImage {
  url: string
  format: string
  type: string
  altText: string
}

export interface Category {
  code: string
  name: string
}

export interface VolumePrice {
  currencyIso: string
  minQuantity: number
  maxQuantity?: number
  value: number
  formattedValue: string
}

export interface Classification {
  code: string
  name: string
  features: ClassificationFeature[]
}

export interface ClassificationFeature {
  code: string
  name: string
  comparable: boolean
  range: boolean
  featureUnit?: {
    name: string
    symbol: string
  }
  featureValues: {
    value: string
  }[]
}

export interface Promotion {
  code: string
  name?: string
  description?: string
  promotionType: string
}

export interface FacetValue {
  id: string
  name: string
  count: number
  selected: boolean
  query: string  // SAP query string to apply this facet
}

export interface Facet {
  code: string
  name: string
  multiSelect: boolean
  values: FacetValue[]
}

export interface AppliedFilter {
  facetCode: string
  facetName: string
  valueCode: string
  valueName: string
  removeQuery: string  // SAP query string to remove this filter
}

export interface ProductSortOption {
  code: string
  name: string
  selected: boolean
}

export interface ProductPagination {
  currentPage: number
  pageSize: number
  totalPages: number
  totalResults: number
}

export interface ProductSearchResponse {
  products: Product[]
  pagination: ProductPagination
  facets: Facet[]
  appliedFilters: AppliedFilter[]
  currentQuery: string
  sorts: ProductSortOption[]
}

export interface CategoryResponse {
  categories: FacetValue[]
  brands: FacetValue[]
  priceRanges: FacetValue[]
  allFacets: Facet[]
}
