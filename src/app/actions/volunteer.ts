'use server'

import { auth } from '@/lib/auth/config'
import { getVolunteerProfilesCollection, getVacanciesCollection, getInstituteProfilesCollection } from '@/lib/db/collections'
import {
  volunteerCompleteSchema,
  type VolunteerFormData,
} from '@/lib/validations/volunteer'
import { revalidatePath } from 'next/cache'
import { ObjectId } from 'mongodb'
import type { ActionResponse } from './auth'
import type { SerializedVolunteerProfile, SerializedVacancyWithInstitute } from '@/types/database'

export async function createVolunteerProfile(
  data: VolunteerFormData
): Promise<ActionResponse<{ profileId: string }>> {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return { success: false, error: 'Unauthorized' }
    }

    const validated = volunteerCompleteSchema.safeParse(data)

    if (!validated.success) {
      return {
        success: false,
        error: 'Invalid form data',
        errors: validated.error.flatten().fieldErrors,
      }
    }

    const volunteers = await getVolunteerProfilesCollection()

    // Check if profile already exists
    const existingProfile = await volunteers.findOne({
      userId: new ObjectId(session.user.id),
    })

    if (existingProfile) {
      return { success: false, error: 'Profile already exists' }
    }

    // Create profile
    const result = await volunteers.insertOne({
      userId: new ObjectId(session.user.id),
      fullName: validated.data.fullName,
      phone: validated.data.phone,
      city: validated.data.city,
      skills: validated.data.skills,
      availability: validated.data.availability,
      bio: validated.data.bio,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as Parameters<typeof volunteers.insertOne>[0])

    if (!result.insertedId) {
      return { success: false, error: 'Failed to create profile' }
    }

    revalidatePath('/volunteer/dashboard')

    return { success: true, data: { profileId: result.insertedId.toString() } }
  } catch (error) {
    console.error('Error creating volunteer profile:', error)
    return { success: false, error: 'Failed to create profile' }
  }
}

export async function getVolunteerProfile(
  userId: string
): Promise<ActionResponse<SerializedVolunteerProfile>> {
  try {
    const volunteers = await getVolunteerProfilesCollection()

    const profile = await volunteers.findOne({
      userId: new ObjectId(userId),
    })

    if (!profile) {
      return { success: false, error: 'Profile not found' }
    }

    return {
      success: true,
      data: {
        ...profile,
        _id: profile._id.toString(),
        userId: profile.userId.toString(),
        createdAt: profile.createdAt.toISOString(),
        updatedAt: profile.updatedAt.toISOString(),
      },
    }
  } catch (error) {
    console.error('Error fetching volunteer profile:', error)
    return { success: false, error: 'Failed to fetch profile' }
  }
}

export async function updateVolunteerProfile(
  data: Partial<VolunteerFormData>
): Promise<ActionResponse> {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return { success: false, error: 'Unauthorized' }
    }

    const volunteers = await getVolunteerProfilesCollection()

    const result = await volunteers.updateOne(
      { userId: new ObjectId(session.user.id) },
      {
        $set: {
          ...data,
          updatedAt: new Date(),
        },
      }
    )

    if (result.modifiedCount === 0) {
      return { success: false, error: 'Profile not found or no changes made' }
    }

    revalidatePath('/volunteer/dashboard')

    return { success: true }
  } catch (error) {
    console.error('Error updating volunteer profile:', error)
    return { success: false, error: 'Failed to update profile' }
  }
}

export async function toggleVolunteerActive(isActive: boolean): Promise<ActionResponse> {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return { success: false, error: 'Unauthorized' }
    }

    const volunteers = await getVolunteerProfilesCollection()

    await volunteers.updateOne(
      { userId: new ObjectId(session.user.id) },
      { $set: { isActive, updatedAt: new Date() } }
    )

    revalidatePath('/volunteer/dashboard')

    return { success: true }
  } catch (error) {
    console.error('Error toggling volunteer status:', error)
    return { success: false, error: 'Failed to update status' }
  }
}

export async function getAvailableOpportunities(params?: {
  skill?: string
  city?: string
  page?: number
  limit?: number
}): Promise<ActionResponse<{ vacancies: SerializedVacancyWithInstitute[]; total: number }>> {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return { success: false, error: 'Unauthorized' }
    }

    const page = params?.page ?? 1
    const limit = params?.limit ?? 10
    const skip = (page - 1) * limit

    const vacancies = await getVacanciesCollection()
    const institutes = await getInstituteProfilesCollection()

    // Build filter - only show OPEN vacancies
    const vacancyFilter: Record<string, unknown> = { status: 'OPEN' }
    if (params?.skill) {
      vacancyFilter.requiredSkills = { $in: [params.skill] }
    }

    // If city filter is applied, first get institutes in that city
    if (params?.city) {
      const cityInstitutes = await institutes.find({ city: params.city }).toArray()
      const cityInstituteIds = cityInstitutes.map((i) => i._id)
      vacancyFilter.instituteId = { $in: cityInstituteIds }
    }

    const [vacancyList, total] = await Promise.all([
      vacancies
        .find(vacancyFilter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .toArray(),
      vacancies.countDocuments(vacancyFilter),
    ])

    // Get institute IDs from vacancies and fetch their info
    const vacancyInstituteIds = [...new Set(vacancyList.map((v) => v.instituteId))]
    const institutesList = await institutes.find({ _id: { $in: vacancyInstituteIds } }).toArray()
    const instituteMap = new Map(institutesList.map((i) => [i._id.toString(), i]))

    const serializedVacancies: SerializedVacancyWithInstitute[] = vacancyList.map((v) => {
      const institute = instituteMap.get(v.instituteId.toString())
      return {
        _id: v._id.toString(),
        instituteId: v.instituteId.toString(),
        title: v.title,
        description: v.description,
        requiredSkills: v.requiredSkills,
        duration: v.duration,
        status: v.status,
        createdAt: v.createdAt.toISOString(),
        updatedAt: v.updatedAt.toISOString(),
        instituteName: institute?.instituteName ?? 'Unknown Institute',
        instituteCity: institute?.city ?? '',
        organizationType: institute?.organizationType ?? '',
      }
    })

    return { success: true, data: { vacancies: serializedVacancies, total } }
  } catch (error) {
    console.error('Error fetching opportunities:', error)
    return { success: false, error: 'Failed to fetch opportunities' }
  }
}
