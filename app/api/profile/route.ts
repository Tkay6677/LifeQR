import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { connectDB } from '@/lib/mongodb'
import { Profile } from '@/models'
import { profileCompleteness } from '@/lib/utils'

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  await connectDB()
  const profile = await Profile.findOne({ userId: session.user.id }).lean()
  return NextResponse.json({ profile })
}

export async function PUT(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    await connectDB()

    const complete = profileCompleteness(body)
    const profile = await Profile.findOneAndUpdate(
      { userId: session.user.id },
      { ...body, profileComplete: complete, updatedAt: new Date() },
      { new: true, upsert: true }
    ).lean()

    return NextResponse.json({ profile })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 })
  }
}
