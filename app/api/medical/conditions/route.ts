import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { connectDB } from '@/lib/mongodb'
import { MedicalCondition } from '@/models'

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  await connectDB()
  const conditions = await MedicalCondition.find({ userId: session.user.id }).sort({ createdAt: -1 })
  return NextResponse.json({ conditions })
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    const body = await req.json()
    await connectDB()
    const condition = await MedicalCondition.create({ ...body, userId: session.user.id })
    return NextResponse.json({ condition }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create condition' }, { status: 500 })
  }
}
