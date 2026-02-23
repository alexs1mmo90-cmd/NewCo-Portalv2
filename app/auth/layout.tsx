export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Auth pages have their own full-page layout, no sidebar/header
  return children
}
