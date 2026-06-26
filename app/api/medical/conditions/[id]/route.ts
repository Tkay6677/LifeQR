import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { connectDB } from '@/lib/mongodb'
import { MedicalCondition } from '@/models'

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id } = await params
  try {
    const body = await req.json()
    await connectDB()
    const condition = await MedicalCondition.findOneAndUpdate(
      { _id: id, userId: session.user.id },
      body,
      { new: true }
    )
    if (!condition) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json({ condition })
  } catch {
    return NextResponse.json({ error: 'Failed to update' }, { status: 500 })
  }
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id } = await params
  await connectDB()
  await MedicalCondition.findOneAndDelete({ _id: id, userId: session.user.id })
  return NextResponse.json({ success: true })
}
