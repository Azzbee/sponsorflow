import { getCurrentUser, getCurrentOrganization } from '@/lib/auth/utils'
import { redirect } from 'next/navigation'
import { DashboardContent } from '@/components/dashboard/dashboard-content'

export default async function DashboardPage() {
  const user = await getCurrentUser()

  if (!user) {
    redirect('/login')
  }

  const organization = await getCurrentOrganization()

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold gradient-text">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back! Here's your sponsorship overview.
          </p>
        </div>
      </div>

      {/* Dashboard Content */}
      <DashboardContent />
    </div>
  )
}
