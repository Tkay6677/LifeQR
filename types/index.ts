export type VisibilityLevel = 'public' | 'emergency' | 'private' | 'hidden'

export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-' | 'Unknown'

export type Severity = 'mild' | 'moderate' | 'severe' | 'critical'

export type Gender = 'male' | 'female' | 'non-binary' | 'prefer-not-to-say' | 'other'

export interface UserProfile {
  _id?: string
  userId: string
  fullName: string
  preferredName?: string
  dateOfBirth?: Date
  gender?: Gender
  bloodGroup?: BloodGroup
  height?: number // cm
  heightUnit?: 'cm' | 'ft'
  weight?: number // kg
  weightUnit?: 'kg' | 'lbs'
  photo?: string
  country?: string
  language?: string
  emergencyPhrase?: string
  profileComplete: number // percentage
  privacySettings: {
    fullName: VisibilityLevel
    dateOfBirth: VisibilityLevel
    bloodGroup: VisibilityLevel
    photo: VisibilityLevel
    weight: VisibilityLevel
    height: VisibilityLevel
  }
  createdAt?: Date
  updatedAt?: Date
}

export interface MedicalCondition {
  _id?: string
  userId: string
  name: string
  severity: Severity
  diagnosisDate?: Date
  notes?: string
  emergencyInstructions: ChecklistItem[]
  visibility: VisibilityLevel
  createdAt?: Date
}

export interface ChecklistItem {
  id: string
  text: string
  order: number
  critical?: boolean
}

export interface Allergy {
  _id?: string
  userId: string
  name: string
  type: 'medicine' | 'food' | 'environmental' | 'other'
  severity: Severity
  reaction?: string
  treatment?: string
  visibility: VisibilityLevel
  createdAt?: Date
}

export interface Medication {
  _id?: string
  userId: string
  name: string
  dosage: string
  frequency: string
  purpose?: string
  photo?: string
  instructions?: string
  visibility: VisibilityLevel
  createdAt?: Date
}

export interface EmergencyContact {
  _id?: string
  userId: string
  name: string
  relationship: string
  phone: string
  email?: string
  priority: number
  whatsapp?: string
  visibility: VisibilityLevel
  createdAt?: Date
}

export interface QRCode {
  _id?: string
  userId: string
  uuid: string
  shortCode: string
  label?: string
  isActive: boolean
  scanCount: number
  lastScannedAt?: Date
  createdAt?: Date
}

export interface ScanLog {
  _id?: string
  qrCodeId: string
  userId: string
  scannedAt: Date
  country?: string
  city?: string
  ip?: string
  device?: string
  browser?: string
  os?: string
  successful: boolean
}

export interface EmergencyProfile {
  profile: Partial<UserProfile>
  conditions: MedicalCondition[]
  allergies: Allergy[]
  medications: Medication[]
  contacts: EmergencyContact[]
  qrCode: QRCode
}
