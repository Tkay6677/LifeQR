import Link from 'next/link'
import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'

export default async function HomePage() {
  const session = await auth()
  if (session?.user) redirect('/dashboard')

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="border-b border-gray-100 px-4 sm:px-6 py-4 flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <span className="text-white text-sm font-bold">♥</span>
          </div>
          <span className="font-bold text-gray-900 text-base sm:text-lg">LifeQR</span>
        </div>
        <div className="flex items-center gap-2 sm:gap-4">
          <Link href="/login" className="text-gray-600 hover:text-gray-900 text-xs sm:text-sm font-medium py-2 px-2 sm:px-0">Sign in</Link>
          <Link href="/register" className="bg-red-600 text-white px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium hover:bg-red-700 transition-colors whitespace-nowrap">
            Get started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="px-4 sm:px-6 pt-8 sm:pt-20 pb-12 sm:pb-16">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-red-50 text-red-700 px-3 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium mb-4 sm:mb-6">
            <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
            Emergency-ready in under 5 minutes
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-4 sm:mb-6 leading-tight">
            Your medical information<br />
            <span className="text-red-600">when every second counts</span>
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-gray-600 mb-8 sm:mb-10 max-w-2xl mx-auto leading-relaxed">
            Create an emergency medical profile and generate a QR code. Anyone can scan it — no app needed — to instantly know what to do before help arrives.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
            <Link href="/register" className="bg-red-600 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-lg sm:rounded-xl font-semibold text-base sm:text-lg hover:bg-red-700 transition-colors shadow-lg shadow-red-100 w-full sm:w-auto">
              Create your free profile →
            </Link>
            <Link href="/e/demo" className="border border-gray-200 text-gray-700 px-6 sm:px-8 py-3 sm:py-4 rounded-lg sm:rounded-xl font-semibold text-base sm:text-lg hover:bg-gray-50 transition-colors w-full sm:w-auto">
              View demo card
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-gray-50 py-12 sm:py-20 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 text-center mb-2 sm:mb-4">How it works</h2>
          <p className="text-gray-600 text-center mb-8 sm:mb-12 text-sm sm:text-base">Three steps. No app required to scan.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8">
            {[
              { step: '01', title: 'Create your profile', desc: 'Add your medical conditions, allergies, medications, and emergency contacts. You control exactly what\'s visible.', icon: '📋' },
              { step: '02', title: 'Get your QR code', desc: 'Instantly generate a unique QR code linked to your emergency profile. Download, print, or save it to your phone.', icon: '📱' },
              { step: '03', title: 'Anyone can scan it', desc: 'First responders or bystanders scan the code with any camera to see your emergency instructions and who to call.', icon: '🔍' },
            ].map(({ step, title, desc, icon }) => (
              <div key={step} className="bg-white rounded-lg sm:rounded-2xl p-5 sm:p-6 border border-gray-100 hover:shadow-md transition-shadow">
                <div className="text-2xl sm:text-3xl mb-4">{icon}</div>
                <div className="text-xs font-bold text-red-600 tracking-widest mb-2">{step}</div>
                <h3 className="font-semibold text-gray-900 text-base sm:text-lg mb-2">{title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-red-600 py-12 sm:py-16 px-4 sm:px-6 text-center">
        <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3 sm:mb-4">Be prepared. It takes 5 minutes.</h2>
        <p className="text-red-100 mb-6 sm:mb-8 text-base sm:text-lg">Free forever. No credit card required.</p>
        <Link href="/register" className="bg-white text-red-600 px-6 sm:px-8 py-3 sm:py-4 rounded-lg sm:rounded-xl font-semibold text-base sm:text-lg hover:bg-red-50 transition-colors inline-block">
          Create your emergency profile →
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-6 sm:py-8 px-4 sm:px-6 text-center text-gray-400 text-xs sm:text-sm">
        <p>© {new Date().getFullYear()} LifeQR. This platform does not replace professional medical advice.</p>
      </footer>
    </div>
  )
}
