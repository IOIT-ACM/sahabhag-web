import { NextRequest, NextResponse } from 'next/server'
import { ObjectId } from 'mongodb'
import { getVolunteerProfilesCollection } from '@/lib/db/collections'
import { auth } from '@/lib/auth/config'
import type { VolunteerStatus } from '@/types/database'

export async function GET() {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 })
    }

    const volunteers = await getVolunteerProfilesCollection()
    const profile = await volunteers.findOne({ userId: new ObjectId(session.user.id) })

    if (!profile) {
      return NextResponse.json({ success: false, error: 'Profile not found' }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      data: {
        _id: profile._id.toString(),
        userId: profile.userId.toString(),
        fullName: profile.fullName,
        phone: profile.phone,
        city: profile.city,
        skills: profile.skills,
        availability: profile.availability,
        bio: profile.bio,
        status: profile.status,
        isActive: profile.isActive,
        createdAt: profile.createdAt.toISOString(),
        updatedAt: profile.updatedAt.toISOString(),
      },
    })
  } catch (error) {
    console.error('Get volunteer profile error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch profile' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 })
    }

    const body = await request.json()
    const { fullName, phone, city, skills, availability, bio, status } = body

    // Validate required fields
    if (!fullName || !phone || !city || !skills || skills.length === 0 || !availability) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const volunteers = await getVolunteerProfilesCollection()

    const result = await volunteers.updateOne(
      { userId: new ObjectId(session.user.id) },
      {
        $set: {
          fullName,
          phone,
          city,
          skills,
          availability,
          bio: bio || '',
          status: (status as VolunteerStatus) || 'AVAILABLE',
          updatedAt: new Date(),
        },
      }
    )

    if (result.matchedCount === 0) {
      return NextResponse.json({ success: false, error: 'Profile not found' }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Update volunteer profile error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update profile' },
      { status: 500 }
    )
  }
}
