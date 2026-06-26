import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { connectDB } from '@/lib/mongodb'
import { Profile, MedicalCondition, Allergy, Medication, EmergencyContact, QRCode, ScanLog } from '@/models'

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  await connectDB()
  const uid = session.user.id

  const [profile, conditions, allergies, medications, contacts, qrCodes, recentScans, totalScans] = await Promise.all([
    Profile.findOne({ userId: uid }).lean() as any,
    MedicalCondition.countDocuments({ userId: uid }),
    Allergy.countDocuments({ userId: uid }),
    Medication.countDocuments({ userId: uid }),
    EmergencyContact.countDocuments({ userId: uid }),
    QRCode.find({ userId: uid }).lean(),
    ScanLog.find({ userId: uid }).sort({ scannedAt: -1 }).limit(5).lean(),
    ScanLog.countDocuments({ userId: uid }),
  ])

  const totalQrScans = (qrCodes as any[]).reduce((sum: number, q: any) => sum + (q.scanCount || 0), 0)

  return NextResponse.json({
    profileComplete: profile?.profileComplete || 0,
    conditions,
    allergies,
    medications,
    contacts,
    qrCodes: qrCodes.length,
    totalScans: totalQrScans,
    recentScans,
  })
}
