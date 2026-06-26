import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date | string | undefined): string {
  if (!date) return '—'
  return new Date(date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function calculateAge(dob: Date | string | undefined): number | null {
  if (!dob) return null
  const birth = new Date(dob)
  const today = new Date()
  let age = today.getFullYear() - birth.getFullYear()
  const m = today.getMonth() - birth.getMonth()
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--
  return age
}

export function severityColor(severity: string): string {
  switch (severity) {
    case 'mild': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
    case 'moderate': return 'bg-orange-100 text-orange-800 border-orange-200'
    case 'severe': return 'bg-red-100 text-red-800 border-red-200'
    case 'critical': return 'bg-red-600 text-white border-red-700'
    default: return 'bg-gray-100 text-gray-700 border-gray-200'
  }
}

export function visibilityColor(v: string): string {
  switch (v) {
    case 'public': return 'text-green-600'
    case 'emergency': return 'text-orange-500'
    case 'private': return 'text-gray-500'
    case 'hidden': return 'text-red-500'
    default: return 'text-gray-400'
  }
}

export function generateShortCode(length = 8): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789'
  return Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}

export function profileCompleteness(profile: Record<string, unknown>): number {
  const fields = ['fullName', 'dateOfBirth', 'gender', 'bloodGroup', 'photo', 'country', 'emergencyPhrase']
  const filled = fields.filter(f => profile[f]).length
  return Math.round((filled / fields.length) * 100)
}
