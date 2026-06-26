import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import DashboardSidebar from '@/components/dashboard/Sidebar'
import DashboardTopbar from '@/components/dashboard/Topbar'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  if (!session?.user) redirect('/login')

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden flex-col lg:flex-row">
      {/* Sidebar - hidden on mobile, shown on lg */}
      <div className="hidden lg:flex flex-col flex-shrink-0">
        <DashboardSidebar user={session.user} />
      </div>
      
      {/* Mobile sidebar - shown on mobile */}
      <div className="lg:hidden flex-shrink-0">
        <DashboardSidebar user={session.user} isMobile={true} />
      </div>
      
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <DashboardTopbar user={session.user} />
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
