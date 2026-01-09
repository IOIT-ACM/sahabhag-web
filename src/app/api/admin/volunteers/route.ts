import { NextRequest, NextResponse } from 'next/server'
import { getVolunteerProfilesCollection } from '@/lib/db/collections'
import { requireAdmin } from '@/lib/auth/utils'
import type { SerializedVolunteerProfile, VolunteerStatus } from '@/types/database'

export async function GET(request: NextRequest) {
  try {
    await requireAdmin()

    const searchParams = request.nextUrl.searchParams
    const search = searchParams.get('search') || ''
    const city = searchParams.get('city') || ''
    const skill = searchParams.get('skill') || ''
    const status = searchParams.get('status') || ''
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')

    const volunteers = await getVolunteerProfilesCollection()

    // Build query
    const query: Record<string, unknown> = { isActive: true }

    if (search) {
      query.fullName = { $regex: search, $options: 'i' }
    }

    if (city) {
      query.city = city
    }

    if (skill) {
      query.skills = skill
    }

    if (status) {
      query.status = status as VolunteerStatus
    }

    const skip = (page - 1) * limit

    const [volunteerDocs, total] = await Promise.all([
      volunteers.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray(),
      volunteers.countDocuments(query),
    ])

    const serializedVolunteers: SerializedVolunteerProfile[] = volunteerDocs.map((doc) => ({
      _id: doc._id.toString(),
      userId: doc.userId.toString(),
      fullName: doc.fullName,
      phone: doc.phone,
      city: doc.city,
      skills: doc.skills,
      availability: doc.availability,
      bio: doc.bio,
      status: doc.status,
      isActive: doc.isActive,
      createdAt: doc.createdAt.toISOString(),
      updatedAt: doc.updatedAt.toISOString(),
    }))

    return NextResponse.json({
      success: true,
      data: { volunteers: serializedVolunteers, total },
    })
  } catch (error) {
    console.error('Get volunteers error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch volunteers' },
      { status: 500 }
    )
  }
}
