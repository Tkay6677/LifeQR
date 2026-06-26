import mongoose, { Schema, model, models } from 'mongoose'

// ─── User ────────────────────────────────────────────────
const UserSchema = new Schema({
  name: String,
  email: { type: String, unique: true, required: true },
  emailVerified: Date,
  image: String,
  password: String,
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  twoFactorEnabled: { type: Boolean, default: false },
  twoFactorSecret: String,
  createdAt: { type: Date, default: Date.now },
}, { timestamps: true })

export const User = models.User || model('User', UserSchema)

// ─── Profile ─────────────────────────────────────────────
const PrivacySettingSchema = new Schema({
  fullName: { type: String, default: 'public' },
  dateOfBirth: { type: String, default: 'emergency' },
  bloodGroup: { type: String, default: 'public' },
  photo: { type: String, default: 'public' },
  weight: { type: String, default: 'private' },
  height: { type: String, default: 'private' },
}, { _id: false })

const ProfileSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  fullName: String,
  preferredName: String,
  dateOfBirth: Date,
  gender: String,
  bloodGroup: String,
  height: Number,
  heightUnit: { type: String, default: 'cm' },
  weight: Number,
  weightUnit: { type: String, default: 'kg' },
  photo: String,
  country: String,
  language: { type: String, default: 'en' },
  emergencyPhrase: String,
  profileComplete: { type: Number, default: 0 },
  privacySettings: { type: PrivacySettingSchema, default: {} },
}, { timestamps: true })

export const Profile = models.Profile || model('Profile', ProfileSchema)

// ─── Medical Condition ────────────────────────────────────
const ChecklistItemSchema = new Schema({
  id: String,
  text: String,
  order: Number,
  critical: { type: Boolean, default: false },
}, { _id: false })

const MedicalConditionSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  severity: { type: String, enum: ['mild', 'moderate', 'severe', 'critical'], default: 'moderate' },
  diagnosisDate: Date,
  notes: String,
  emergencyInstructions: [ChecklistItemSchema],
  visibility: { type: String, default: 'public' },
}, { timestamps: true })

export const MedicalCondition = models.MedicalCondition || model('MedicalCondition', MedicalConditionSchema)

// ─── Allergy ──────────────────────────────────────────────
const AllergySchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  type: { type: String, enum: ['medicine', 'food', 'environmental', 'other'], default: 'medicine' },
  severity: { type: String, enum: ['mild', 'moderate', 'severe', 'critical'], default: 'moderate' },
  reaction: String,
  treatment: String,
  visibility: { type: String, default: 'public' },
}, { timestamps: true })

export const Allergy = models.Allergy || model('Allergy', AllergySchema)

// ─── Medication ───────────────────────────────────────────
const MedicationSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  dosage: String,
  frequency: String,
  purpose: String,
  photo: String,
  instructions: String,
  visibility: { type: String, default: 'public' },
}, { timestamps: true })

export const Medication = models.Medication || model('Medication', MedicationSchema)

// ─── Emergency Contact ────────────────────────────────────
const EmergencyContactSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  relationship: String,
  phone: { type: String, required: true },
  email: String,
  priority: { type: Number, default: 1 },
  whatsapp: String,
  visibility: { type: String, default: 'public' },
}, { timestamps: true })

export const EmergencyContact = models.EmergencyContact || model('EmergencyContact', EmergencyContactSchema)

// ─── QR Code ─────────────────────────────────────────────
const QRCodeSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  uuid: { type: String, required: true, unique: true },
  shortCode: { type: String, required: true, unique: true },
  label: String,
  isActive: { type: Boolean, default: true },
  scanCount: { type: Number, default: 0 },
  lastScannedAt: Date,
}, { timestamps: true })

export const QRCode = models.QRCode || model('QRCode', QRCodeSchema)

// ─── Scan Log ─────────────────────────────────────────────
const ScanLogSchema = new Schema({
  qrCodeId: { type: Schema.Types.ObjectId, ref: 'QRCode', required: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  scannedAt: { type: Date, default: Date.now },
  country: String,
  city: String,
  ip: String,
  device: String,
  browser: String,
  os: String,
  successful: { type: Boolean, default: true },
}, { timestamps: true })

export const ScanLog = models.ScanLog || model('ScanLog', ScanLogSchema)

// ─── Notification ─────────────────────────────────────────
const NotificationSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  type: String,
  title: String,
  message: String,
  read: { type: Boolean, default: false },
  data: Schema.Types.Mixed,
}, { timestamps: true })

export const Notification = models.Notification || model('Notification', NotificationSchema)
