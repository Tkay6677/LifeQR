import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { connectDB } from '@/lib/mongodb'
import { Allergy } from '@/models'

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id } = await params
  const body = await req.json()
  await connectDB()
  const allergy = await Allergy.findOneAndUpdate({ _id: id, userId: session.user.id }, body, { new: true })
  if (!allergy) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({ allergy })
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id } = await params
  await connectDB()
  await Allergy.findOneAndDelete({ _id: id, userId: session.user.id })
  return NextResponse.json({ success: true })
}
