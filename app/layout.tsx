import type { Metadata, Viewport } from 'next'
import './globals.css'
import { Toaster } from 'sonner'
import SessionProvider from '@/components/SessionProvider'
import { auth } from '@/lib/auth'

export const metadata: Metadata = {
  title: {
    default: 'LifeQR — Emergency Medical ID',
    template: '%s | LifeQR',
  },
  description: 'Your medical information when every second counts. Create an emergency medical profile with a scannable QR code.',
  keywords: ['emergency', 'medical ID', 'QR code', 'first aid', 'health profile'],
  manifest: '/manifest.json',
  icons: { icon: '/favicon.ico' },
  openGraph: {
    title: 'LifeQR — Emergency Medical ID',
    description: 'Your medical information when every second counts.',
    type: 'website',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#DC2626',
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900 min-h-screen">
        <SessionProvider session={session}>
          {children}
          <Toaster position="top-right" richColors closeButton />
        </SessionProvider>
      </body>
    </html>
  )
}
