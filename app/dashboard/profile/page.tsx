'use client'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown']
const VISIBILITY_OPTIONS = ['public', 'emergency', 'private', 'hidden'] as const
const VISIBILITY_LABELS = { public: '🌍 Public', emergency: '🚨 Emergency only', private: '🔒 Private', hidden: '🚫 Hidden' }

export default function ProfilePage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState<Record<string, string>>({
    fullName: '', preferredName: '', dateOfBirth: '', gender: '',
    bloodGroup: '', height: '', weight: '', country: '', emergencyPhrase: '',
  })
  const [privacy, setPrivacy] = useState<Record<string, string>>({
    fullName: 'public', dateOfBirth: 'emergency', bloodGroup: 'public',
    photo: 'public', weight: 'private', height: 'private',
  })

  useEffect(() => {
    fetch('/api/profile')
      .then(r => r.json())
      .then(({ profile }) => {
        if (profile) {
          setForm({
            fullName: profile.fullName || '',
            preferredName: profile.preferredName || '',
            dateOfBirth: profile.dateOfBirth ? new Date(profile.dateOfBirth).toISOString().split('T')[0] : '',
            gender: profile.gender || '',
            bloodGroup: profile.bloodGroup || '',
            height: profile.height?.toString() || '',
            weight: profile.weight?.toString() || '',
            country: profile.country || '',
            emergencyPhrase: profile.emergencyPhrase || '',
          })
          if (profile.privacySettings) setPrivacy(profile.privacySettings)
        }
      })
      .finally(() => setLoading(false))
  }, [])

  async function handleSave() {
    setSaving(true)
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, privacySettings: privacy }),
      })
      if (res.ok) toast.success('Profile saved')
      else toast.error('Failed to save profile')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return (
    <div className="space-y-4">
      {[1,2,3].map(i => <div key={i} className="bg-white rounded-2xl border border-gray-100 p-6 animate-pulse h-32" />)}
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Personal info */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h2 className="font-semibold text-gray-900 mb-5">Personal Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { key: 'fullName', label: 'Full name', placeholder: 'Sarah Anderson', type: 'text' },
            { key: 'preferredName', label: 'Preferred name / nickname', placeholder: 'Ada', type: 'text' },
            { key: 'dateOfBirth', label: 'Date of birth', placeholder: '', type: 'date' },
            { key: 'country', label: 'Country', placeholder: 'Nigeria', type: 'text' },
            { key: 'height', label: 'Height (cm)', placeholder: '170', type: 'number' },
            { key: 'weight', label: 'Weight (kg)', placeholder: '65', type: 'number' },
          ].map(({ key, label, placeholder, type }) => (
            <div key={key}>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
              <input
                type={type}
                value={form[key]}
                onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                placeholder={placeholder}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
            </div>
          ))}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Gender</label>
            <select
              value={form.gender}
              onChange={e => setForm(f => ({ ...f, gender: e.target.value }))}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
            >
              <option value="">Select gender</option>
              {['Male', 'Female', 'Non-binary', 'Prefer not to say', 'Other'].map(g => (
                <option key={g} value={g.toLowerCase().replace(/ /g, '-')}>{g}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Blood group</label>
            <select
              value={form.bloodGroup}
              onChange={e => setForm(f => ({ ...f, bloodGroup: e.target.value }))}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
            >
              <option value="">Select blood group</option>
              {BLOOD_GROUPS.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
        </div>

        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Emergency phrase
            <span className="ml-2 text-xs text-gray-400 font-normal">What should responders know first?</span>
          </label>
          <textarea
            value={form.emergencyPhrase}
            onChange={e => setForm(f => ({ ...f, emergencyPhrase: e.target.value }))}
            placeholder="e.g. I have Type 1 Diabetes. If unconscious, do NOT give food/water. Check for glucose kit in left pocket."
            rows={3}
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
          />
        </div>
      </div>

      {/* Privacy settings */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h2 className="font-semibold text-gray-900 mb-1">Privacy Settings</h2>
        <p className="text-sm text-gray-400 mb-5">Control who can see each piece of information when your QR code is scanned.</p>
        <div className="space-y-3">
          {[
            { key: 'fullName', label: 'Full name' },
            { key: 'dateOfBirth', label: 'Date of birth' },
            { key: 'bloodGroup', label: 'Blood group' },
            { key: 'photo', label: 'Profile photo' },
            { key: 'height', label: 'Height' },
            { key: 'weight', label: 'Weight' },
          ].map(({ key, label }) => (
            <div key={key} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
              <span className="text-sm font-medium text-gray-700">{label}</span>
              <select
                value={privacy[key] || 'public'}
                onChange={e => setPrivacy(p => ({ ...p, [key]: e.target.value }))}
                className="border border-gray-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-red-500 bg-white"
              >
                {VISIBILITY_OPTIONS.map(v => (
                  <option key={v} value={v}>{VISIBILITY_LABELS[v]}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
        <div className="mt-4 p-3 bg-blue-50 rounded-xl text-xs text-blue-700">
          <strong>Public</strong> — visible to anyone scanning · <strong>Emergency only</strong> — shown on emergency card · <strong>Private</strong> — only you · <strong>Hidden</strong> — completely hidden
        </div>
      </div>

      <div className="flex justify-end">
        <button
          onClick={handleSave}
          disabled={saving}
          className="bg-red-600 text-white px-8 py-2.5 rounded-xl font-medium text-sm hover:bg-red-700 transition-colors disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save profile'}
        </button>
      </div>
    </div>
  )
}
