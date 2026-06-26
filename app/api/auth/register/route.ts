import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { connectDB } from '@/lib/mongodb'
import { User, Profile, QRCode } from '@/models'
import { generateShortCode } from '@/lib/utils'
import { v4 as uuidv4 } from 'uuid'

export async function POST(req: NextRequest) {
  try {
    const { name, email, password } = await req.json()

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 })
    }
    if (password.length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 })
    }

    await connectDB()

    const existing = await User.findOne({ email: email.toLowerCase() })
    if (existing) {
      return NextResponse.json({ error: 'An account with this email already exists' }, { status: 409 })
    }

    const hashed = await bcrypt.hash(password, 12)
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashed,
      role: 'user',
    })

    // Auto-create profile
    await Profile.create({
      userId: user._id,
      fullName: name,
      profileComplete: 10,
    })

    // Auto-generate first QR code
    await QRCode.create({
      userId: user._id,
      uuid: uuidv4(),
      shortCode: generateShortCode(),
      label: 'Primary QR',
      isActive: true,
    })

    return NextResponse.json({ success: true, message: 'Account created successfully' }, { status: 201 })
  } catch (error) {
    console.error('Register error:', error)
    return NextResponse.json({ error: 'Failed to create account' }, { status: 500 })
  }
}
