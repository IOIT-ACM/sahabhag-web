'use server'

import { auth } from '@/lib/auth/config'
import {
  getVolunteerProfilesCollection,
  getInstituteProfilesCollection,
  getUsersCollection,
} from '@/lib/db/collections'
import type { ActionResponse } from './auth'
import type { SerializedVolunteerProfile, SerializedInstituteProfile } from '@/types/database'
import type { Filter } from 'mongodb'
import type { VolunteerProfileDocument, InstituteProfileDocument } from '@/types/database'

interface GetVolunteersParams {
  page?: number
  limit?: number
  city?: string
  skills?: string[]
  isActive?: boolean
  search?: string
}

interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  totalPages: number
}

export async function getVolunteers(
  params: GetVolunteersParams = {}
): Promise<ActionResponse<PaginatedResponse<SerializedVolunteerProfile>>> {
  try {
    const session = await auth()

    if (!session?.user?.id || session.user.role !== 'ADMIN') {
      return { success: false, error: 'Unauthorized' }
    }

    const { page = 1, limit = 10, city, skills, isActive, search } = params

    const volunteers = await getVolunteerProfilesCollection()

    // Build filter
    const filter: Filter<VolunteerProfileDocument> = {}

    if (city) {
      filter.city = city
    }

    if (skills && skills.length > 0) {
      filter.skills = { $in: skills }
    }

    if (typeof isActive === 'boolean') {
      filter.isActive = isActive
    }

    if (search) {
      filter.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { city: { $regex: search, $options: 'i' } },
      ]
    }

    const total = await volunteers.countDocuments(filter)
    const totalPages = Math.ceil(total / limit)
    const skip = (page - 1) * limit

    const volunteerList = await volunteers
      .find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .toArray()

    return {
      success: true,
      data: {
        data: volunteerList.map((v) => ({
          ...v,
          _id: v._id.toString(),
          userId: v.userId.toString(),
          createdAt: v.createdAt.toISOString(),
          updatedAt: v.updatedAt.toISOString(),
        })),
        total,
        page,
        totalPages,
      },
    }
  } catch (error) {
    console.error('Error fetching volunteers:', error)
    return { success: false, error: 'Failed to fetch volunteers' }
  }
}

interface GetInstitutesParams {
  page?: number
  limit?: number
  city?: string
  organizationType?: string
  isVerified?: boolean
  search?: string
}

export async function getInstitutes(
  params: GetInstitutesParams = {}
): Promise<ActionResponse<PaginatedResponse<SerializedInstituteProfile>>> {
  try {
    const session = await auth()

    if (!session?.user?.id || session.user.role !== 'ADMIN') {
      return { success: false, error: 'Unauthorized' }
    }

    const { page = 1, limit = 10, city, organizationType, isVerified, search } = params

    const institutes = await getInstituteProfilesCollection()

    // Build filter
    const filter: Filter<InstituteProfileDocument> = {}

    if (city) {
      filter.city = city
    }

    if (organizationType) {
      filter.organizationType = organizationType as InstituteProfileDocument['organizationType']
    }

    if (typeof isVerified === 'boolean') {
      filter.isVerified = isVerified
    }

    if (search) {
      filter.$or = [
        { instituteName: { $regex: search, $options: 'i' } },
        { city: { $regex: search, $options: 'i' } },
      ]
    }

    const total = await institutes.countDocuments(filter)
    const totalPages = Math.ceil(total / limit)
    const skip = (page - 1) * limit

    const instituteList = await institutes
      .find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .toArray()

    return {
      success: true,
      data: {
        data: instituteList.map((i) => ({
          ...i,
          _id: i._id.toString(),
          userId: i.userId.toString(),
          createdAt: i.createdAt.toISOString(),
          updatedAt: i.updatedAt.toISOString(),
        })),
        total,
        page,
        totalPages,
      },
    }
  } catch (error) {
    console.error('Error fetching institutes:', error)
    return { success: false, error: 'Failed to fetch institutes' }
  }
}

export async function verifyInstitute(instituteId: string): Promise<ActionResponse> {
  try {
    const session = await auth()

    if (!session?.user?.id || session.user.role !== 'ADMIN') {
      return { success: false, error: 'Unauthorized' }
    }

    const institutes = await getInstituteProfilesCollection()

    const { ObjectId } = await import('mongodb')

    const result = await institutes.updateOne(
      { _id: new ObjectId(instituteId) },
      { $set: { isVerified: true, updatedAt: new Date() } }
    )

    if (result.modifiedCount === 0) {
      return { success: false, error: 'Institute not found' }
    }

    return { success: true }
  } catch (error) {
    console.error('Error verifying institute:', error)
    return { success: false, error: 'Failed to verify institute' }
  }
}

interface AnalyticsData {
  totalVolunteers: number
  activeVolunteers: number
  totalInstitutes: number
  verifiedInstitutes: number
  totalUsers: number
  citiesCount: number
}

export async function getAnalytics(): Promise<ActionResponse<AnalyticsData>> {
  try {
    const session = await auth()

    if (!session?.user?.id || session.user.role !== 'ADMIN') {
      return { success: false, error: 'Unauthorized' }
    }

    const volunteers = await getVolunteerProfilesCollection()
    const institutes = await getInstituteProfilesCollection()
    const users = await getUsersCollection()

    const [
      totalVolunteers,
      activeVolunteers,
      totalInstitutes,
      verifiedInstitutes,
      totalUsers,
      volunteerCities,
    ] = await Promise.all([
      volunteers.countDocuments(),
      volunteers.countDocuments({ isActive: true }),
      institutes.countDocuments(),
      institutes.countDocuments({ isVerified: true }),
      users.countDocuments(),
      volunteers.distinct('city'),
    ])

    return {
      success: true,
      data: {
        totalVolunteers,
        activeVolunteers,
        totalInstitutes,
        verifiedInstitutes,
        totalUsers,
        citiesCount: volunteerCities.length,
      },
    }
  } catch (error) {
    console.error('Error fetching analytics:', error)
    return { success: false, error: 'Failed to fetch analytics' }
  }
}
