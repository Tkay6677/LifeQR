import { auth } from '@/lib/auth'
import { connectDB } from '@/lib/mongodb'
import { Profile, MedicalCondition, Allergy, Medication, EmergencyContact, QRCode, ScanLog } from '@/models'
import Link from 'next/link'

export default async function DashboardPage() {
  const session = await auth()
  const uid = session!.user!.id
  await connectDB()

  const [profile, conditions, allergies, medications, contacts, qrCodes, totalScans, recentScans] = await Promise.all([
    Profile.findOne({ userId: uid }).lean(),
    MedicalCondition.countDocuments({ userId: uid }),
    Allergy.countDocuments({ userId: uid }),
    Medication.countDocuments({ userId: uid }),
    EmergencyContact.countDocuments({ userId: uid }),
    QRCode.find({ userId: uid }).lean(),
    ScanLog.countDocuments({ userId: uid }),
    ScanLog.find({ userId: uid }).sort({ scannedAt: -1 }).limit(3).lean(),
  ]) as [any, number, number, number, number, any[], number, any[]]

  const totalQrScans = qrCodes.reduce((sum: number, q: any) => sum + (q.scanCount || 0), 0)
  const profileComplete = profile?.profileComplete || 0

  const readinessScore = Math.round(
    (profileComplete * 0.3) +
    (Math.min(conditions, 1) * 20) +
    (Math.min(allergies, 1) * 15) +
    (Math.min(contacts, 1) * 25) +
    (Math.min(medications, 1) * 10)
  )

  const primaryQR = qrCodes[0]
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

  const statCards = [
    { label: 'Profile Complete', value: `${profileComplete}%`, icon: '👤', href: '/dashboard/profile', color: 'blue' },
    { label: 'Conditions', value: conditions, icon: '🏥', href: '/dashboard/medical', color: 'purple' },
    { label: 'Allergies', value: allergies, icon: '⚠️', href: '/dashboard/medical', color: 'yellow' },
    { label: 'Contacts', value: contacts, icon: '📞', href: '/dashboard/contacts', color: 'green' },
    { label: 'Medications', value: medications, icon: '💊', href: '/dashboard/medications', color: 'teal' },
    { label: 'Total QR Scans', value: totalQrScans, icon: '📱', href: '/dashboard/scans', color: 'red' },
  ]

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Readiness banner */}
      <div className={`rounded-lg sm:rounded-2xl p-4 sm:p-6 ${readinessScore >= 70 ? 'bg-green-50 border border-green-100' : readinessScore >= 40 ? 'bg-yellow-50 border border-yellow-100' : 'bg-red-50 border border-red-100'}`}>
        <div className="flex flex-col gap-4">
          <div>
            <div className="text-xs sm:text-sm font-medium text-gray-600 mb-1">Emergency Readiness Score</div>
            <div className="flex items-end gap-2 mb-2">
              <span className="text-3xl sm:text-4xl font-bold text-gray-900">{readinessScore}</span>
              <span className="text-base sm:text-lg text-gray-400 mb-1">/100</span>
            </div>
            <p className="text-xs sm:text-sm text-gray-600 mb-4">
              {readinessScore < 40 ? '⚠️ Your profile needs more information to be useful in an emergency.' :
               readinessScore < 70 ? '📋 Good start. Add more details to improve your emergency readiness.' :
               '✅ Your profile is well prepared for emergencies.'}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            {!conditions && (
              <Link href="/dashboard/medical" className="bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-lg text-xs sm:text-sm font-medium hover:bg-gray-50 transition-colors text-center">
                Add conditions →
              </Link>
            )}
            {!contacts && (
              <Link href="/dashboard/contacts" className="bg-red-600 text-white px-4 py-2 rounded-lg text-xs sm:text-sm font-medium hover:bg-red-700 transition-colors text-center">
                Add emergency contact →
              </Link>
            )}
          </div>
          <div className="bg-white rounded-full h-2 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-700 ${readinessScore >= 70 ? 'bg-green-500' : readinessScore >= 40 ? 'bg-yellow-500' : 'bg-red-500'}`}
              style={{ width: `${readinessScore}%` }}
            />
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {statCards.map(({ label, value, icon, href }) => (
          <Link key={label} href={href} className="bg-white rounded-lg sm:rounded-xl border border-gray-100 p-3 sm:p-4 hover:border-gray-200 hover:shadow-sm transition-all active:scale-95 sm:active:scale-100">
            <div className="text-xl sm:text-2xl mb-2">{icon}</div>
            <div className="text-xl sm:text-2xl font-bold text-gray-900">{value}</div>
            <div className="text-xs sm:text-sm text-gray-400 mt-0.5 line-clamp-1">{label}</div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* QR Code card */}
        <div className="bg-white rounded-lg sm:rounded-2xl border border-gray-100 p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900 text-sm sm:text-base">Your Primary QR Code</h3>
            <Link href="/dashboard/qr" className="text-xs text-red-600 hover:underline">Manage →</Link>
          </div>
          {primaryQR ? (
            <div className="text-center">
              <div className="bg-gray-50 rounded-lg sm:rounded-xl p-4 mb-4 inline-block">
                <div className="text-4xl sm:text-6xl">📱</div>
              </div>
              <div className="text-xs sm:text-sm text-gray-600 mb-1 break-all">
                Scan link: <span className="font-mono text-gray-900 bg-gray-100 px-2 py-1 rounded text-xs">/e/{primaryQR.shortCode}</span>
              </div>
              <div className="text-xs text-gray-400 mb-4">Scanned {primaryQR.scanCount} times</div>
              <Link href="/dashboard/qr" className="block w-full text-center bg-red-600 text-white py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-xs sm:text-sm font-medium hover:bg-red-700 transition-colors">
                Download QR Code
              </Link>
            </div>
          ) : (
            <div className="text-center py-6">
              <div className="text-3xl sm:text-4xl mb-3">📱</div>
              <p className="text-gray-500 text-xs sm:text-sm mb-4">No QR code yet. Generate your first one.</p>
              <Link href="/dashboard/qr" className="bg-red-600 text-white px-6 py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-xs sm:text-sm font-medium hover:bg-red-700 transition-colors">
                Generate QR Code
              </Link>
            </div>
          )}
        </div>

        {/* Quick actions */}
        <div className="bg-white rounded-lg sm:rounded-2xl border border-gray-100 p-4 sm:p-6">
          <h3 className="font-semibold text-gray-900 mb-3 sm:mb-4 text-sm sm:text-base">Quick Setup</h3>
          <div className="space-y-1 sm:space-y-2">
            {[
              { done: (profile?.fullName && profile?.bloodGroup), href: '/dashboard/profile', label: 'Complete personal info', sub: 'Name, blood type, DOB' },
              { done: conditions > 0, href: '/dashboard/medical', label: 'Add medical condition', sub: 'With emergency instructions' },
              { done: allergies > 0, href: '/dashboard/medical', label: 'Add allergies', sub: 'Medicine, food, environmental' },
              { done: contacts > 0, href: '/dashboard/contacts', label: 'Add emergency contact', sub: 'Who to call first' },
              { done: qrCodes.length > 0, href: '/dashboard/qr', label: 'Download QR code', sub: 'Print or save to phone' },
            ].map(({ done, href, label, sub }) => (
              <Link key={label} href={href} className={`flex items-center gap-3 p-2 sm:p-3 rounded-lg transition-all ${done ? 'opacity-50' : 'hover:bg-gray-50'}`}>
                <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs ${done ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                  {done ? '✓' : '○'}
                </div>
                <div className="min-w-0 flex-1">
                  <div className={`text-xs sm:text-sm font-medium ${done ? 'line-through text-gray-400' : 'text-gray-900'}`}>{label}</div>
                  <div className="text-xs text-gray-400">{sub}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Recent scans */}
      {recentScans.length > 0 && (
        <div className="bg-white rounded-lg sm:rounded-2xl border border-gray-100 p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900 text-sm sm:text-base">Recent Scans</h3>
            <Link href="/dashboard/scans" className="text-xs text-red-600 hover:underline">View all →</Link>
          </div>
          <div className="space-y-2 sm:space-y-3">
            {recentScans.map((scan: any) => (
              <div key={scan._id.toString()} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0 gap-3">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <div className="w-7 h-7 sm:w-8 sm:h-8 bg-red-50 rounded flex items-center justify-center text-sm flex-shrink-0">📍</div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs sm:text-sm font-medium text-gray-900 truncate">{scan.device || 'Unknown device'} · {scan.browser || 'Unknown browser'}</div>
                    <div className="text-xs text-gray-400 truncate">{scan.country || 'Unknown location'} · {scan.os || ''}</div>
                  </div>
                </div>
                <div className="text-xs text-gray-400 flex-shrink-0">
                  {new Date(scan.scannedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
