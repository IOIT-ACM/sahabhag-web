import { NextRequest, NextResponse } from 'next/server'
import { ObjectId } from 'mongodb'
import { getInstituteProfilesCollection } from '@/lib/db/collections'
import { auth } from '@/lib/auth/config'
import type { OrganizationType } from '@/types/database'

export async function GET() {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 })
    }

    const institutes = await getInstituteProfilesCollection()
    const profile = await institutes.findOne({ userId: new ObjectId(session.user.id) })

    if (!profile) {
      return NextResponse.json({ success: false, error: 'Profile not found' }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      data: {
        _id: profile._id.toString(),
        userId: profile.userId.toString(),
        instituteName: profile.instituteName,
        contactPerson: profile.contactPerson,
        phone: profile.phone,
        address: profile.address,
        city: profile.city,
        organizationType: profile.organizationType,
        isVerified: profile.isVerified,
        isActive: profile.isActive,
        createdAt: profile.createdAt.toISOString(),
        updatedAt: profile.updatedAt.toISOString(),
      },
    })
  } catch (error) {
    console.error('Get institute profile error:', error)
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
    const { instituteName, contactPerson, phone, address, city, organizationType } = body

    // Validate required fields
    if (!instituteName || !contactPerson || !phone || !address || !city || !organizationType) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const institutes = await getInstituteProfilesCollection()

    const result = await institutes.updateOne(
      { userId: new ObjectId(session.user.id) },
      {
        $set: {
          instituteName,
          contactPerson,
          phone,
          address,
          city,
          organizationType: organizationType as OrganizationType,
          updatedAt: new Date(),
        },
      }
    )

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { success: false, error: 'Profile not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Update institute profile error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update profile' },
      { status: 500 }
    )
  }
}
