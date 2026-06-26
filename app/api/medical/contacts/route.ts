import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { connectDB } from '@/lib/mongodb'
import { EmergencyContact } from '@/models'

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  await connectDB()
  const contacts = await EmergencyContact.find({ userId: session.user.id }).sort({ priority: 1 })
  return NextResponse.json({ contacts })
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const body = await req.json()
  await connectDB()
  const count = await EmergencyContact.countDocuments({ userId: session.user.id })
  const contact = await EmergencyContact.create({ ...body, userId: session.user.id, priority: count + 1 })
  return NextResponse.json({ contact }, { status: 201 })
}
