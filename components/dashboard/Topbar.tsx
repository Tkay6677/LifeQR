'use client'
import { usePathname } from 'next/navigation'

const titles: Record<string, { title: string; subtitle: string }> = {
  '/dashboard': { title: 'Overview', subtitle: 'Your emergency profile at a glance' },
  '/dashboard/profile': { title: 'My Profile', subtitle: 'Personal information and privacy settings' },
  '/dashboard/medical': { title: 'Medical Information', subtitle: 'Conditions, allergies, and emergency instructions' },
  '/dashboard/contacts': { title: 'Emergency Contacts', subtitle: 'People to call when an emergency occurs' },
  '/dashboard/medications': { title: 'Medications', subtitle: 'Current medications and dosages' },
  '/dashboard/qr': { title: 'QR Codes', subtitle: 'Generate and manage your emergency QR codes' },
  '/dashboard/scans': { title: 'Scan History', subtitle: 'When and where your QR code was scanned' },
  '/dashboard/settings': { title: 'Settings', subtitle: 'Account, notifications, and privacy' },
}

export default function DashboardTopbar({ user }: { user: { name?: string | null } }) {
  const pathname = usePathname()
  const page = titles[pathname] || { title: 'LifeQR', subtitle: '' }

  return (
    <header className="bg-white border-b border-gray-100 px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between flex-shrink-0 sticky top-0 z-30">
      <div className="min-w-0 flex-1">
        <h1 className="text-lg sm:text-xl font-semibold text-gray-900 truncate">{page.title}</h1>
        <p className="text-xs sm:text-sm text-gray-400 hidden sm:block truncate">{page.subtitle}</p>
      </div>
      <div className="flex-shrink-0 ml-4">
        <div className="text-xs sm:text-sm text-gray-500 text-right">
          <div>Welcome back</div>
          <div className="font-medium text-gray-900">{user.name?.split(' ')[0]}</div>
        </div>
      </div>
    </header>
  )
}
