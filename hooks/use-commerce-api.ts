"use client"

import { useSession } from "next-auth/react"
import { useCallback, useState } from "react"
import { commerceClientApiCall, CommerceApiError } from "@/lib/commerce-api"

interface UseCommerceApiOptions {
  onError?: (error: CommerceApiError) => void
}

interface UseCommerceApiReturn<T> {
  data: T | null
  error: CommerceApiError | null
  loading: boolean
  execute: (endpoint: string, options?: RequestInit) => Promise<T | null>
  reset: () => void
}

/**
 * Custom hook for making authenticated API calls to SAP Commerce Cloud
 * from client components
 */
export function useCommerceApi<T = any>(
  options: UseCommerceApiOptions = {}
): UseCommerceApiReturn<T> {
  const { data: session, status } = useSession()
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<CommerceApiError | null>(null)
  const [loading, setLoading] = useState(false)

  const execute = useCallback(
    async (endpoint: string, fetchOptions?: RequestInit): Promise<T | null> => {
      if (status !== "authenticated" || !session) {
        const authError = new CommerceApiError(
          "Not authenticated",
          401,
          "Unauthorized"
        )
        setError(authError)
        options.onError?.(authError)
        return null
      }

      setLoading(true)
      setError(null)

      try {
        const result = await commerceClientApiCall<T>(endpoint, fetchOptions)
        setData(result)
        return result
      } catch (err) {
        const apiError =
          err instanceof CommerceApiError
            ? err
            : new CommerceApiError(
                err instanceof Error ? err.message : "Unknown error",
                500,
                "Internal Error"
              )
        setError(apiError)
        options.onError?.(apiError)
        return null
      } finally {
        setLoading(false)
      }
    },
    [session, status, options]
  )

  const reset = useCallback(() => {
    setData(null)
    setError(null)
    setLoading(false)
  }, [])

  return { data, error, loading, execute, reset }
}

/**
 * Hook for fetching data on component mount
 */
export function useCommerceQuery<T = any>(
  endpoint: string,
  options: UseCommerceApiOptions & { enabled?: boolean } = {}
) {
  const { enabled = true, ...apiOptions } = options
  const { data: session, status } = useSession()
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<CommerceApiError | null>(null)
  const [loading, setLoading] = useState(enabled)

  const refetch = useCallback(async () => {
    if (status !== "authenticated" || !session) {
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    try {
      const result = await commerceClientApiCall<T>(endpoint)
      setData(result)
    } catch (err) {
      const apiError =
        err instanceof CommerceApiError
          ? err
          : new CommerceApiError(
              err instanceof Error ? err.message : "Unknown error",
              500,
              "Internal Error"
            )
      setError(apiError)
      apiOptions.onError?.(apiError)
    } finally {
      setLoading(false)
    }
  }, [endpoint, session, status, apiOptions])

  // Fetch data when session is ready and enabled
  useState(() => {
    if (enabled && status === "authenticated") {
      refetch()
    }
  })

  return { data, error, loading, refetch }
}
