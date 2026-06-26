import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { connectDB } from '@/lib/mongodb'
import { Medication } from '@/models'

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  await connectDB()
  const medications = await Medication.find({ userId: session.user.id }).sort({ createdAt: -1 })
  return NextResponse.json({ medications })
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const body = await req.json()
  await connectDB()
  const medication = await Medication.create({ ...body, userId: session.user.id })
  return NextResponse.json({ medication }, { status: 201 })
}
