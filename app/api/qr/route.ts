import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { connectDB } from '@/lib/mongodb'
import { QRCode } from '@/models'
import { generateShortCode } from '@/lib/utils'
import { v4 as uuidv4 } from 'uuid'

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  await connectDB()
  const codes = await QRCode.find({ userId: session.user.id }).sort({ createdAt: -1 })
  return NextResponse.json({ codes })
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    const { label } = await req.json()
    await connectDB()
    const code = await QRCode.create({
      userId: session.user.id,
      uuid: uuidv4(),
      shortCode: generateShortCode(),
      label: label || 'QR Code',
      isActive: true,
    })
    return NextResponse.json({ code }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Failed to generate QR code' }, { status: 500 })
  }
}
