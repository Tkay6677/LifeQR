import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { connectDB } from '@/lib/mongodb'
import { Allergy } from '@/models'

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  await connectDB()
  const allergies = await Allergy.find({ userId: session.user.id }).sort({ createdAt: -1 })
  return NextResponse.json({ allergies })
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    const body = await req.json()
    await connectDB()
    const allergy = await Allergy.create({ ...body, userId: session.user.id })
    return NextResponse.json({ allergy }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Failed to create allergy' }, { status: 500 })
  }
}
