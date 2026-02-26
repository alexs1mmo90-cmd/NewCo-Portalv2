"use client"

import { useState, useEffect, createContext, useContext, ReactNode, useCallback } from 'react'
import { useRouter } from 'next/navigation'

interface User {
  uid: string
  name?: string
  firstName?: string
  lastName?: string
  displayUid?: string
  defaultB2BUnit?: {
    uid: string
    name: string
  }
  currency?: {
    isocode: string
    symbol: string
    name: string
  }
}

interface AuthContextType {
  user: User | null
  loading: boolean
  error: string | null
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>
  logout: () => Promise<void>
  refreshAuth: () => Promise<void>
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const checkAuthStatus = useCallback(async () => {
    try {
      // Use B2B orgUsers endpoint instead of users/current
      const response = await fetch('/api/commerce/orgUsers/current?fields=FULL')
      if (response.ok) {
        const contentType = response.headers.get('content-type')
        if (contentType && contentType.includes('application/json')) {
          const userData = await response.json()
          // Map orgUnit to defaultB2BUnit for header display and include currency
          setUser({
            ...userData,
            defaultB2BUnit: userData.orgUnit,
            currency: userData.currency
          })
          setError(null)
        } else {
          setUser(null)
          setError('Invalid response format from server')
        }
      } else {
        setUser(null)
      }
    } catch (err) {
      console.error('Auth check failed:', err)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    checkAuthStatus()
  }, [checkAuthStatus])

  const login = async (username: string, password: string): Promise<{ success: boolean; error?: string }> => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      })

      if (response.ok) {
        // Fetch user data immediately after successful login
        const userResponse = await fetch('/api/commerce/orgUsers/current?fields=FULL')
        if (userResponse.ok) {
          const userData = await userResponse.json()
          setUser({
            ...userData,
            defaultB2BUnit: userData.orgUnit,
            currency: userData.currency
          })
          setError(null)
          setLoading(false)
          return { success: true }
        } else {
          // Token set but couldn't fetch user
          setLoading(false)
          return { success: true }
        }
      } else {
        const errorData = await response.json()
        const errorMessage = errorData.error || 'Authentication failed'
        setError(errorMessage)
        setLoading(false)
        return { success: false, error: errorMessage }
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Login failed'
      setError(errorMessage)
      setLoading(false)
      return { success: false, error: errorMessage }
    }
  }

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      setUser(null)
      router.push('/auth/signin')
    } catch (err) {
      console.error('Logout error:', err)
    }
  }

  const refreshAuth = async () => {
    try {
      const response = await fetch('/api/auth/refresh', { method: 'POST' })
      if (response.ok) {
        await checkAuthStatus()
      } else {
        setUser(null)
        router.push('/auth/signin')
      }
    } catch (err) {
      console.error('Token refresh failed:', err)
      setUser(null)
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        login,
        logout,
        refreshAuth,
        isAuthenticated: !!user
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
