"use client"

import { Header } from '@/components/header'
import { Sidebar } from '@/components/sidebar'
import { AuthenticatedLayout } from '@/components/authenticated-layout'

export default function MainLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <AuthenticatedLayout
      sidebar={<Sidebar />}
      header={<Header />}
    >
      {children}
    </AuthenticatedLayout>
  )
}
