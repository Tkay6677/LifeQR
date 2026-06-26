import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import { QRCode, Profile, MedicalCondition, Allergy, Medication, EmergencyContact, ScanLog } from '@/models'

export async function GET(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params
  try {
    await connectDB()

    const qrCode = await QRCode.findOne({ shortCode: code, isActive: true })
    if (!qrCode) {
      return NextResponse.json({ error: 'Profile not found or QR code is inactive' }, { status: 404 })
    }

    const userId = qrCode.userId

    // Fetch all public/emergency data
    const [profile, conditions, allergies, medications, contacts] = await Promise.all([
      Profile.findOne({ userId }).lean() as any,
      MedicalCondition.find({ userId, visibility: { $in: ['public', 'emergency'] } }).lean(),
      Allergy.find({ userId, visibility: { $in: ['public', 'emergency'] } }).lean(),
      Medication.find({ userId, visibility: { $in: ['public', 'emergency'] } }).lean(),
      EmergencyContact.find({ userId, visibility: { $in: ['public', 'emergency'] } }).sort({ priority: 1 }).lean(),
    ])

    // Filter profile fields by privacy settings
    const privacySettings = profile?.privacySettings || {}
    const filteredProfile: Record<string, unknown> = {}
    const publicFields = ['fullName', 'preferredName', 'photo', 'bloodGroup', 'country', 'emergencyPhrase']

    publicFields.forEach(field => {
      const vis = privacySettings[field] || 'public'
      if (vis === 'public' || vis === 'emergency') {
        filteredProfile[field] = profile?.[field]
      }
    })

    if (privacySettings.dateOfBirth !== 'private' && privacySettings.dateOfBirth !== 'hidden') {
      filteredProfile.dateOfBirth = profile?.dateOfBirth
    }

    // Log the scan
    const ua = req.headers.get('user-agent') || ''
    await ScanLog.create({
      qrCodeId: qrCode._id,
      userId,
      ip: req.headers.get('x-forwarded-for') || 'unknown',
      device: ua.includes('Mobile') ? 'mobile' : 'desktop',
      browser: ua.includes('Chrome') ? 'Chrome' : ua.includes('Firefox') ? 'Firefox' : ua.includes('Safari') ? 'Safari' : 'Other',
      os: ua.includes('Android') ? 'Android' : ua.includes('iPhone') ? 'iOS' : ua.includes('Windows') ? 'Windows' : 'Other',
      successful: true,
    })

    // Update scan count
    await QRCode.findByIdAndUpdate(qrCode._id, {
      $inc: { scanCount: 1 },
      lastScannedAt: new Date(),
    })

    return NextResponse.json({
      profile: filteredProfile,
      conditions,
      allergies,
      medications,
      contacts,
      qrCode: { label: qrCode.label, shortCode: qrCode.shortCode },
    })
  } catch (error) {
    console.error('Scan error:', error)
    return NextResponse.json({ error: 'Failed to load emergency profile' }, { status: 500 })
  }
}
