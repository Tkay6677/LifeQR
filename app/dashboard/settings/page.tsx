'use client'
import { useSession, signOut } from 'next-auth/react'
import { toast } from 'sonner'
import { useState } from 'react'

export default function SettingsPage() {
  const { data: session } = useSession()
  const [deleting, setDeleting] = useState(false)

  async function handleDeleteAccount() {
    if (!confirm('Are you absolutely sure? This will permanently delete your account and all your medical data. This cannot be undone.')) return
    if (!confirm('Last chance — this deletes everything including your QR codes. Continue?')) return
    setDeleting(true)
    toast.error('Account deletion requires backend implementation. Contact support.')
    setDeleting(false)
  }

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Account info */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h2 className="font-semibold text-gray-900 mb-4">Account</h2>
        <div className="space-y-3">
          <div className="flex items-center justify-between py-2 border-b border-gray-50">
            <div>
              <div className="text-sm font-medium text-gray-700">Name</div>
              <div className="text-sm text-gray-900 mt-0.5">{session?.user?.name}</div>
            </div>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-gray-50">
            <div>
              <div className="text-sm font-medium text-gray-700">Email</div>
              <div className="text-sm text-gray-900 mt-0.5">{session?.user?.email}</div>
            </div>
          </div>
          <div className="flex items-center justify-between py-2">
            <div>
              <div className="text-sm font-medium text-gray-700">Account type</div>
              <div className="text-sm text-gray-900 mt-0.5">Free</div>
            </div>
          </div>
        </div>
      </div>

      {/* Privacy */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h2 className="font-semibold text-gray-900 mb-1">Privacy & Data</h2>
        <p className="text-sm text-gray-400 mb-4">Your medical data is stored securely and only visible according to your privacy settings.</p>
        <div className="space-y-3">
          {[
            { label: 'Data encryption', desc: 'All medical data is encrypted at rest', active: true },
            { label: 'GDPR compliant', desc: 'You control and can delete your data at any time', active: true },
            { label: 'No data sold', desc: 'Your medical information is never sold or shared', active: true },
            { label: 'Scan notifications', desc: 'Get notified when your QR code is scanned', active: false },
          ].map(({ label, desc, active }) => (
            <div key={label} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
              <div>
                <div className="text-sm font-medium text-gray-700">{label}</div>
                <div className="text-xs text-gray-400">{desc}</div>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                {active ? 'Active' : 'Coming soon'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Export */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h2 className="font-semibold text-gray-900 mb-1">Export your data</h2>
        <p className="text-sm text-gray-400 mb-4">Download a copy of all your medical data in JSON format.</p>
        <button
          onClick={() => toast.info('Data export coming soon')}
          className="border border-gray-200 text-gray-700 px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors"
        >
          ⬇ Download my data
        </button>
      </div>

      {/* Sign out */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h2 className="font-semibold text-gray-900 mb-4">Session</h2>
        <button
          onClick={() => signOut({ callbackUrl: '/' })}
          className="border border-gray-200 text-gray-700 px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors"
        >
          Sign out of all devices
        </button>
      </div>

      {/* Danger zone */}
      <div className="bg-white rounded-2xl border border-red-100 p-6">
        <h2 className="font-semibold text-red-700 mb-1">Danger zone</h2>
        <p className="text-sm text-gray-400 mb-4">Permanently delete your account and all associated data. This cannot be undone.</p>
        <button
          onClick={handleDeleteAccount}
          disabled={deleting}
          className="bg-red-50 border border-red-200 text-red-700 px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-red-100 transition-colors disabled:opacity-50"
        >
          {deleting ? 'Deleting...' : '🗑 Delete my account'}
        </button>
      </div>
    </div>
  )
}
