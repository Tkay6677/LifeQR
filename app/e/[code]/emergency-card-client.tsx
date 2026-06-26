'use client'

import { calculateAge, formatDate, severityColor } from '@/lib/utils'
import Link from 'next/link'

interface EmergencyCardClientProps {
  name?: string | null
  preferredName?: string | null
  dob?: Date | null
  blood?: string | null
  photo?: string | null
  emergencyPhrase?: string | null
  conditions: any[]
  allergies: any[]
  medications: any[]
  contacts: any[]
  isDemo?: boolean
}

export default function EmergencyCardClient({
  name,
  preferredName,
  dob,
  blood,
  photo,
  emergencyPhrase,
  conditions,
  allergies,
  medications,
  contacts,
  isDemo = false,
}: EmergencyCardClientProps) {
  const age = dob ? calculateAge(new Date(dob)) : null
  const criticalConditions = conditions.filter(c => c.severity === 'critical' || c.severity === 'severe')
  const criticalAllergies = allergies.filter(a => a.severity === 'critical' || a.severity === 'severe')

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Red emergency header */}
      <div className="bg-gradient-to-br from-red-600 to-red-800 text-white px-4 sm:px-5 pt-6 sm:pt-8 pb-5 sm:pb-6">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center gap-2 mb-4 sm:mb-6">
            <span className="text-xl sm:text-2xl">🚨</span>
            <div>
              <div className="font-bold text-base sm:text-lg leading-none">EMERGENCY MEDICAL ID</div>
              <div className="text-red-200 text-xs mt-0.5">LifeQR · Scan to help</div>
            </div>
          </div>

          {/* Identity */}
          <div className="flex items-center gap-3 sm:gap-4">
            {photo ? (
              <img src={photo} alt="" className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg sm:rounded-2xl object-cover border-2 border-white/30 flex-shrink-0" />
            ) : (
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg sm:rounded-2xl bg-white/20 flex items-center justify-center text-3xl sm:text-4xl flex-shrink-0">
                {name?.charAt(0)?.toUpperCase() || '?'}
              </div>
            )}
            <div>
              <h1 className="text-xl sm:text-2xl font-bold">{preferredName || name || 'Anonymous'}</h1>
              {name && preferredName && name !== preferredName && <div className="text-red-200 text-xs sm:text-sm">{name}</div>}
              <div className="flex flex-wrap gap-2 mt-2">
                {age && <span className="bg-white/20 px-2 py-0.5 rounded text-xs sm:text-sm font-medium">Age {age}</span>}
                {blood && <span className="bg-white/20 px-2 py-0.5 rounded text-xs sm:text-sm font-medium">🩸 {blood}</span>}
                {dob && <span className="bg-white/20 px-2 py-0.5 rounded text-xs sm:text-sm font-medium">{formatDate(new Date(dob))}</span>}
              </div>
            </div>
          </div>

          {/* Emergency phrase */}
          {emergencyPhrase && (
            <div className="mt-4 bg-white/15 border border-white/20 rounded-lg sm:rounded-xl p-3 sm:p-4">
              <div className="text-xs font-semibold text-red-200 mb-1 uppercase tracking-wide">⚠️ Important</div>
              <p className="text-xs sm:text-sm leading-relaxed">{emergencyPhrase}</p>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 sm:px-5 py-4 sm:py-5 space-y-3 sm:space-y-4">
        {/* Call buttons */}
        {contacts.length > 0 && (
          <div className="bg-white rounded-lg sm:rounded-2xl border border-gray-100 p-4 sm:p-4 shadow-sm">
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3 sm:mb-3">Emergency Contacts</div>
            <div className="space-y-3 sm:space-y-3">
              {contacts.slice(0, 3).map((c: any, i: number) => (
                <div key={c._id?.toString()} className="flex items-center gap-3">
                  <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded flex items-center justify-center text-white text-xs sm:text-sm font-bold flex-shrink-0 ${i === 0 ? 'bg-red-600' : 'bg-gray-400'}`}>
                    {c.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-gray-900 text-xs sm:text-sm truncate">{c.name}</div>
                    <div className="text-xs text-gray-400">{c.relationship}</div>
                  </div>
                  <div className="flex gap-1 sm:gap-2 flex-shrink-0">
                    <a
                      href={`tel:${c.phone}`}
                      className="flex items-center gap-1 bg-green-600 text-white px-2 sm:px-4 py-1.5 sm:py-2 rounded text-xs sm:text-sm font-semibold hover:bg-green-700 transition-colors"
                    >
                      <span className="hidden sm:inline">📞 Call</span>
                      <span className="sm:hidden">📞</span>
                    </a>
                    {c.whatsapp && (
                      <a
                        href={`https://wa.me/${c.whatsapp.replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 bg-green-500 text-white px-2 sm:px-3 py-1.5 sm:py-2 rounded text-xs sm:text-sm font-semibold hover:bg-green-600 transition-colors"
                      >
                        💬
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
            {/* Emergency services */}
            <a href="tel:112" className="mt-3 flex items-center justify-center gap-2 w-full bg-red-600 text-white py-2.5 sm:py-3 rounded text-xs sm:text-base font-bold hover:bg-red-700 transition-colors">
              🚑 Call Emergency Services (112)
            </a>
          </div>
        )}

        {contacts.length === 0 && (
          <a href="tel:112" className="flex items-center justify-center gap-2 w-full bg-red-600 text-white py-3 sm:py-4 rounded-lg font-bold text-base sm:text-lg hover:bg-red-700 transition-colors shadow-sm">
            🚑 Call Emergency Services (112)
          </a>
        )}

        {/* Critical alerts */}
        {(criticalConditions.length > 0 || criticalAllergies.length > 0) && (
          <div className="bg-red-50 border border-red-200 rounded-lg sm:rounded-2xl p-4 sm:p-4">
            <div className="text-xs font-semibold text-red-700 uppercase tracking-wide mb-3">⚠️ Critical Alerts</div>
            <div className="space-y-2">
              {criticalConditions.map((c: any) => (
                <div key={c._id?.toString()} className="flex items-center gap-2 text-xs sm:text-sm font-medium text-red-800">
                  <span className="w-2 h-2 bg-red-500 rounded-full flex-shrink-0"></span>
                  <span className="break-words">{c.name} — {c.severity}</span>
                </div>
              ))}
              {criticalAllergies.map((a: any) => (
                <div key={a._id?.toString()} className="flex items-center gap-2 text-xs sm:text-sm font-medium text-red-800">
                  <span className="w-2 h-2 bg-orange-500 rounded-full flex-shrink-0"></span>
                  <span className="break-words">ALLERGY: {a.name} {a.reaction && `→ ${a.reaction}`}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Conditions with instructions */}
        {conditions.map((c: any) => (
          <div key={c._id?.toString()} className="bg-white rounded-lg sm:rounded-2xl border border-gray-100 p-4 sm:p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <span className="font-semibold text-gray-900 text-sm sm:text-base truncate">{c.name}</span>
              <span className={`text-xs px-2 py-0.5 rounded border font-medium flex-shrink-0 ${severityColor(c.severity)}`}>{c.severity}</span>
            </div>
            {c.notes && <p className="text-xs sm:text-sm text-gray-600 mb-3">{c.notes}</p>}
            {c.emergencyInstructions?.length > 0 && (
              <div className="bg-orange-50 rounded text-xs sm:p-3 p-2">
                <div className="text-xs font-semibold text-orange-700 mb-2 uppercase tracking-wide">What to do:</div>
                <ol className="space-y-1.5 sm:space-y-2">
                  {c.emergencyInstructions.map((item: any, idx: number) => (
                    <li key={item.id} className="flex items-start gap-2">
                      <span className="w-5 h-5 bg-orange-100 text-orange-700 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span className={`text-xs sm:text-sm text-gray-800 ${item.critical ? 'font-semibold' : ''}`}>
                        {item.critical && '⚠ '}
                        {item.text}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        ))}

        {/* Allergies */}
        {allergies.length > 0 && (
          <div className="bg-white rounded-lg sm:rounded-2xl border border-gray-100 p-4 sm:p-4 shadow-sm">
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Allergies</div>
            <div className="space-y-2">
              {allergies.map((a: any) => (
                <div key={a._id?.toString()} className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-900 text-xs sm:text-sm break-words">{a.name}</span>
                      <span className={`text-xs px-2 py-0.5 rounded border font-medium flex-shrink-0 ${severityColor(a.severity)}`}>{a.severity}</span>
                    </div>
                    {a.reaction && <p className="text-xs text-gray-600 mt-0.5">Reaction: {a.reaction}</p>}
                    {a.treatment && <p className="text-xs text-orange-700 font-medium mt-0.5">→ {a.treatment}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Medications */}
        {medications.length > 0 && (
          <div className="bg-white rounded-lg sm:rounded-2xl border border-gray-100 p-4 sm:p-4 shadow-sm">
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Current Medications</div>
            <div className="space-y-2">
              {medications.map((m: any) => (
                <div key={m._id?.toString()} className="text-xs sm:text-sm">
                  <span className="font-medium text-gray-900">{m.name}</span>
                  {m.dosage && <span className="text-gray-600"> · {m.dosage}</span>}
                  {m.frequency && <span className="text-gray-600"> · {m.frequency}</span>}
                  {m.instructions && <p className="text-xs text-orange-700 mt-0.5">⚠ {m.instructions}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* GPS button */}
        <button
          onClick={() => {
            if (navigator.geolocation) {
              navigator.geolocation.getCurrentPosition(pos => {
                window.open(`https://maps.google.com?q=${pos.coords.latitude},${pos.coords.longitude}`)
              })
            }
          }}
          className="w-full border border-gray-200 text-gray-700 py-2.5 sm:py-3 rounded-lg text-xs sm:text-sm font-medium hover:bg-gray-50 transition-colors"
        >
          📍 Share this location
        </button>

        {/* Print */}
        <button onClick={() => window.print()} className="w-full border border-gray-200 text-gray-400 py-2 sm:py-2.5 rounded-lg text-xs sm:text-sm hover:bg-gray-50 transition-colors no-print">
          🖨 Print this card
        </button>

        {/* Footer */}
        <div className="text-center pt-2 pb-6">
          <Link href="/" className="text-xs text-gray-400 hover:text-gray-600">
            Powered by LifeQR · Create your free emergency profile at lifeqr.app
          </Link>
        </div>
      </div>
    </div>
  )
}
