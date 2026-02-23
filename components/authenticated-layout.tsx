"use client"

import { useAuth } from "@/hooks/use-auth"
import { ReactNode } from "react"
import { Skeleton } from "@/components/ui/skeleton"

interface AuthenticatedLayoutProps {
  children: ReactNode
  sidebar: ReactNode
  header: ReactNode
}

function LoadingScreen() {
  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Sidebar skeleton */}
      <div className="w-64 border-r bg-card p-4 space-y-4">
        <Skeleton className="h-8 w-32" />
        <div className="space-y-2 mt-8">
          {[1, 2, 3, 4, 5].map(i => (
            <Skeleton key={i} className="h-8 w-full" />
          ))}
        </div>
      </div>
      {/* Main content skeleton */}
      <div className="flex-1 flex flex-col">
        <div className="h-16 border-b px-6 flex items-center">
          <Skeleton className="h-8 w-48" />
        </div>
        <div className="flex-1 p-6">
          <Skeleton className="h-8 w-64 mb-6" />
          <div className="grid grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export function AuthenticatedLayout({ children, sidebar, header }: AuthenticatedLayoutProps) {
  const { loading } = useAuth()

  // Show skeleton while checking auth status (middleware handles redirects)
  if (loading) {
    return <LoadingScreen />
  }

  // Show the authenticated layout with sidebar and header
  // Middleware ensures only authenticated users reach here
  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {sidebar}
      <div className="flex-1 flex flex-col">
        {header}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
