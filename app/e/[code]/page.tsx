import { notFound } from 'next/navigation'
import { connectDB } from '@/lib/mongodb'
import { QRCode, Profile, MedicalCondition, Allergy, Medication, EmergencyContact, ScanLog } from '@/models'
import { formatDate, calculateAge, severityColor } from '@/lib/utils'
import { headers } from 'next/headers'
import Link from 'next/link'
import type { Metadata } from 'next'
import EmergencyCardClient from './emergency-card-client'

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }): Promise<Metadata> {
  return { title: 'Emergency Medical Profile | LifeQR', robots: 'noindex' }
}

export default async function EmergencyCardPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params
  if (code === 'demo') {
    return (
      <EmergencyCardClient
        name="Sarah Anderson"
        preferredName="Sarah"
        dob={new Date('1992-06-14')}
        blood="O+"
        photo={null}
        emergencyPhrase="I have Type 1 Diabetes. If unconscious, do NOT give food or water. Check for glucose kit in left jacket pocket. Call my mother first."
        conditions={[{
          _id: '1', name: 'Type 1 Diabetes', severity: 'severe', notes: 'Insulin-dependent since age 12',
          emergencyInstructions: [
            { id: 'a', text: 'Stay calm and call for help', order: 0, critical: false },
            { id: 'b', text: 'Do NOT give food or water if unconscious', order: 1, critical: true },
            { id: 'c', text: 'Look for glucose gel in left jacket pocket', order: 2, critical: true },
            { id: 'd', text: 'If conscious and able to swallow, give glucose drink', order: 3, critical: false },
            { id: 'e', text: 'Call ambulance if no improvement in 5 minutes', order: 4, critical: true },
          ]
        }, {
          _id: '2', name: 'Epilepsy', severity: 'moderate', notes: 'Tonic-clonic seizures, usually under 3 minutes',
          emergencyInstructions: [
            { id: 'f', text: 'Stay calm — most seizures stop on their own', order: 0, critical: false },
            { id: 'g', text: 'Clear the area of sharp or hard objects', order: 1, critical: false },
            { id: 'h', text: 'Cushion my head with something soft', order: 2, critical: false },
            { id: 'i', text: 'Do NOT hold me down or put anything in my mouth', order: 3, critical: true },
            { id: 'j', text: 'Turn me on my side after the seizure stops', order: 4, critical: false },
            { id: 'k', text: 'Call ambulance if seizure lasts more than 5 minutes', order: 5, critical: true },
          ]
        }]}
        allergies={[
          { _id: '1', name: 'Penicillin', type: 'medicine', severity: 'critical', reaction: 'Anaphylaxis', treatment: 'EpiPen in right jacket pocket. Call ambulance immediately.' },
          { _id: '2', name: 'Peanuts', type: 'food', severity: 'severe', reaction: 'Severe hives, breathing difficulty', treatment: 'Use EpiPen, call 112' },
        ]}
        medications={[
          { _id: '1', name: 'Insulin (NovoRapid)', dosage: '4–8 units', frequency: 'Before meals', instructions: 'Check blood sugar first' },
          { _id: '2', name: 'Levetiracetam', dosage: '500mg', frequency: 'Twice daily', instructions: 'Anti-seizure medication — do not skip' },
        ]}
        contacts={[
          { _id: '1', name: 'Daisy Anderson', relationship: 'Mother', phone: '+234 801 234 5678', priority: 1, whatsapp: '+2348012345678' },
          { _id: '2', name: 'John Anderson', relationship: 'Neurologist', phone: '+234 1 460 3200', priority: 2 },
        ]}
      />
    )
  }

  await connectDB()
  const qrCode = await QRCode.findOne({ shortCode: code, isActive: true }).lean() as any
  if (!qrCode) notFound()

  const uid = qrCode.userId
  const [profile, conditions, allergies, medications, contacts] = await Promise.all([
    Profile.findOne({ userId: uid }).lean(),
    MedicalCondition.find({ userId: uid, visibility: { $in: ['public', 'emergency'] } }).lean(),
    Allergy.find({ userId: uid, visibility: { $in: ['public', 'emergency'] } }).lean(),
    Medication.find({ userId: uid, visibility: { $in: ['public', 'emergency'] } }).lean(),
    EmergencyContact.find({ userId: uid, visibility: { $in: ['public', 'emergency'] } }).sort({ priority: 1 }).lean(),
  ]) as [any, any[], any[], any[], any[]]

  const hdrs = await headers()
  const ua = hdrs.get('user-agent') || ''
  await Promise.all([
    ScanLog.create({
      qrCodeId: qrCode._id, userId: uid,
      ip: hdrs.get('x-forwarded-for') || 'unknown',
      device: ua.includes('Mobile') ? 'mobile' : 'desktop',
      browser: ua.includes('Chrome') ? 'Chrome' : ua.includes('Firefox') ? 'Firefox' : ua.includes('Safari') ? 'Safari' : 'Other',
      os: ua.includes('Android') ? 'Android' : ua.includes('iPhone') ? 'iOS' : ua.includes('Windows') ? 'Windows' : 'Other',
      successful: true,
    }),
    QRCode.findByIdAndUpdate(qrCode._id, { $inc: { scanCount: 1 }, lastScannedAt: new Date() }),
  ])

  const privacy = profile?.privacySettings || {}
  const name = ['public','emergency'].includes(privacy.fullName || 'public') ? profile?.fullName : null
  const dob = ['public','emergency'].includes(privacy.dateOfBirth || 'emergency') ? profile?.dateOfBirth : null
  const blood = ['public','emergency'].includes(privacy.bloodGroup || 'public') ? profile?.bloodGroup : null
  const photo = ['public','emergency'].includes(privacy.photo || 'public') ? profile?.photo : null

  return <EmergencyCardClient
    name={name} preferredName={profile?.preferredName} dob={dob} blood={blood} photo={photo}
    emergencyPhrase={profile?.emergencyPhrase}
    conditions={conditions} allergies={allergies} medications={medications} contacts={contacts}
  />
}
