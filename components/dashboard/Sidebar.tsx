'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import { useState } from 'react'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/dashboard', label: 'Overview', icon: '⊞' },
  { href: '/dashboard/profile', label: 'My Profile', icon: '👤' },
  { href: '/dashboard/medical', label: 'Medical Info', icon: '🏥' },
  { href: '/dashboard/contacts', label: 'Emergency Contacts', icon: '📞' },
  { href: '/dashboard/medications', label: 'Medications', icon: '💊' },
  { href: '/dashboard/qr', label: 'QR Codes', icon: '📱' },
  { href: '/dashboard/scans', label: 'Scan History', icon: '📊' },
  { href: '/dashboard/settings', label: 'Settings', icon: '⚙️' },
]

export default function DashboardSidebar({ 
  user, 
  isMobile = false 
}: { 
  user: { name?: string | null; email?: string | null; image?: string | null }; 
  isMobile?: boolean 
}) {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)

  const NavContent = () => (
    <>
      {/* Logo */}
      <div className="px-5 py-5 border-b border-gray-100">
        <Link href="/" className="flex items-center gap-2.5" onClick={() => isMobile && setIsOpen(false)}>
          <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <span className="text-white text-sm font-bold">♥</span>
          </div>
          <div>
            <div className="font-bold text-gray-900 text-sm leading-none">LifeQR</div>
            <div className="text-xs text-gray-400 mt-0.5">Emergency Medical ID</div>
          </div>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 px-3 space-y-0.5 overflow-y-auto">
        {navItems.map(({ href, label, icon }) => {
          const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href))
          return (
            <Link
              key={href}
              href={href}
              onClick={() => isMobile && setIsOpen(false)}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                active
                  ? 'bg-red-50 text-red-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              )}
            >
              <span className="text-base w-5 text-center">{icon}</span>
              <span>{label}</span>
            </Link>
          )
        })}
      </nav>

      {/* User footer */}
      <div className="border-t border-gray-100 p-4">
        <div className="flex items-center gap-3 mb-3">
          {user.image ? (
            <img src={user.image} alt="" className="w-8 h-8 rounded-full flex-shrink-0" />
          ) : (
            <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center text-red-700 font-semibold text-sm flex-shrink-0">
              {user.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
          )}
          <div className="flex-1 min-w-0 hidden sm:block">
            <div className="text-sm font-medium text-gray-900 truncate">{user.name}</div>
            <div className="text-xs text-gray-400 truncate">{user.email}</div>
          </div>
        </div>
        <button
          onClick={() => {
            signOut({ callbackUrl: '/' })
            isMobile && setIsOpen(false)
          }}
          className="w-full text-left text-xs text-gray-400 hover:text-red-600 transition-colors px-1"
        >
          Sign out →
        </button>
      </div>
    </>
  )

  if (isMobile) {
    return (
      <>
        {/* Mobile Menu Button */}
        <div className="sticky top-0 z-40 bg-white border-b border-gray-100 px-4 py-3 flex items-center gap-3">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="Toggle menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={isOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
            </svg>
          </button>
          <div className="flex-1 font-bold text-gray-900">LifeQR</div>
        </div>

        {/* Mobile Drawer */}
        {isOpen && (
          <>
            {/* Overlay */}
            <div
              className="fixed inset-0 bg-black/30 z-30 lg:hidden"
              onClick={() => setIsOpen(false)}
            />
            {/* Drawer */}
            <aside className="fixed inset-y-0 left-0 w-60 bg-white z-40 flex flex-col flex-shrink-0 overflow-hidden">
              <NavContent />
            </aside>
          </>
        )}
      </>
    )
  }

  // Desktop sidebar
  return (
    <aside className="w-60 bg-white border-r border-gray-100 flex flex-col flex-shrink-0">
      <NavContent />
    </aside>
  )
}
