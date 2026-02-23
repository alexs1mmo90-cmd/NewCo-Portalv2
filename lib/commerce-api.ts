import { getServerSession } from "next-auth"
import { authOptions } from "./auth"

const COMMERCE_CLOUD_BASE_URL = process.env.COMMERCE_CLOUD_BASE_URL
const BASE_SITE = process.env.COMMERCE_CLOUD_BASE_SITE || "powertools"

export interface CommerceApiOptions extends RequestInit {
  params?: Record<string, string>
}

export class CommerceApiError extends Error {
  status: number
  statusText: string
  
  constructor(message: string, status: number, statusText: string) {
    super(message)
    this.name = "CommerceApiError"
    this.status = status
    this.statusText = statusText
  }
}

/**
 * Server-side API call to SAP Commerce Cloud OCC APIs
 * Use this in Server Components and API routes
 */
export async function commerceApiCall<T = any>(
  endpoint: string,
  options: CommerceApiOptions = {}
): Promise<T> {
  const session = await getServerSession(authOptions)

  if (!session?.accessToken) {
    throw new CommerceApiError("No valid session", 401, "Unauthorized")
  }

  const { params, ...fetchOptions } = options
  
  let url = `${COMMERCE_CLOUD_BASE_URL}/occ/v2/${BASE_SITE}${endpoint}`
  
  if (params) {
    const searchParams = new URLSearchParams(params)
    url += `?${searchParams.toString()}`
  }

  const response = await fetch(url, {
    ...fetchOptions,
    headers: {
      Authorization: `Bearer ${session.accessToken}`,
      "Content-Type": "application/json",
      ...fetchOptions.headers,
    },
  })

  if (!response.ok) {
    const errorText = await response.text()
    console.error(`Commerce API Error [${response.status}]:`, errorText)
    throw new CommerceApiError(
      `API call failed: ${response.statusText}`,
      response.status,
      response.statusText
    )
  }

  return response.json()
}

/**
 * Client-side API call wrapper
 * Routes through Next.js API to keep tokens secure
 */
export async function commerceClientApiCall<T = any>(
  endpoint: string,
  options: CommerceApiOptions = {}
): Promise<T> {
  const { params, ...fetchOptions } = options
  
  let url = `/api/commerce${endpoint}`
  
  if (params) {
    const searchParams = new URLSearchParams(params)
    url += `?${searchParams.toString()}`
  }

  const response = await fetch(url, {
    ...fetchOptions,
    headers: {
      "Content-Type": "application/json",
      ...fetchOptions.headers,
    },
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: response.statusText }))
    throw new CommerceApiError(
      errorData.error || "API call failed",
      response.status,
      response.statusText
    )
  }

  return response.json()
}

// =============================================================================
// SAP Commerce Cloud B2B API Helpers
// =============================================================================

/**
 * Get current user profile
 */
export async function getCurrentUser() {
  return commerceApiCall("/users/current")
}

/**
 * Get user's B2B organization/unit
 */
export async function getUserOrgUnit() {
  return commerceApiCall("/users/current/orgUnit")
}

/**
 * Get products from catalog
 */
export async function getProducts(params?: {
  query?: string
  currentPage?: number
  pageSize?: number
  sort?: string
  categoryCode?: string
}) {
  return commerceApiCall("/products/search", {
    params: params as Record<string, string>,
  })
}

/**
 * Get product details
 */
export async function getProduct(productCode: string) {
  return commerceApiCall(`/products/${productCode}`)
}

/**
 * Get user's cart
 */
export async function getCart(cartId?: string) {
  const id = cartId || "current"
  return commerceApiCall(`/users/current/carts/${id}`)
}

/**
 * Create a new cart
 */
export async function createCart() {
  return commerceApiCall("/users/current/carts", {
    method: "POST",
  })
}

/**
 * Add item to cart
 */
export async function addToCart(
  productCode: string,
  quantity: number = 1,
  cartId?: string
) {
  const id = cartId || "current"
  return commerceApiCall(`/users/current/carts/${id}/entries`, {
    method: "POST",
    body: JSON.stringify({
      product: { code: productCode },
      quantity,
    }),
  })
}

/**
 * Get user's orders
 */
export async function getOrders(params?: {
  currentPage?: number
  pageSize?: number
  sort?: string
  statuses?: string
}) {
  return commerceApiCall("/users/current/orders", {
    params: params as Record<string, string>,
  })
}

/**
 * Get order details
 */
export async function getOrder(orderCode: string) {
  return commerceApiCall(`/users/current/orders/${orderCode}`)
}

/**
 * Get B2B cost centers
 */
export async function getCostCenters() {
  return commerceApiCall("/costcenters")
}

/**
 * Get B2B budgets
 */
export async function getBudgets() {
  return commerceApiCall("/users/current/budgets")
}
