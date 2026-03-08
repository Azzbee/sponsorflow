export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Auth pages (login/signup) have their own full-screen layouts
  // So we don't wrap them with any additional styling
  return <>{children}</>
}