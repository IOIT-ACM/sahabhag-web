'use server'

import { auth } from '@/lib/auth/config'
import { getInstituteProfilesCollection, getVacanciesCollection } from '@/lib/db/collections'
import {
  instituteRegistrationSchema,
  vacancySchema,
  type InstituteRegistrationInput,
  type VacancyInput,
} from '@/lib/validations/institute'
import { revalidatePath } from 'next/cache'
import { ObjectId } from 'mongodb'
import type { ActionResponse } from './auth'
import type { SerializedInstituteProfile, SerializedVacancy } from '@/types/database'

export async function createInstituteProfile(
  data: InstituteRegistrationInput
): Promise<ActionResponse<{ profileId: string }>> {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return { success: false, error: 'Unauthorized' }
    }

    const validated = instituteRegistrationSchema.safeParse(data)

    if (!validated.success) {
      return {
        success: false,
        error: 'Invalid form data',
        errors: validated.error.flatten().fieldErrors,
      }
    }

    const institutes = await getInstituteProfilesCollection()

    // Check if profile already exists
    const existingProfile = await institutes.findOne({
      userId: new ObjectId(session.user.id),
    })

    if (existingProfile) {
      return { success: false, error: 'Profile already exists' }
    }

    // Create profile
    const result = await institutes.insertOne({
      userId: new ObjectId(session.user.id),
      instituteName: validated.data.instituteName,
      contactPerson: validated.data.contactPerson,
      phone: validated.data.phone,
      address: validated.data.address,
      city: validated.data.city,
      organizationType: validated.data.organizationType,
      isVerified: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as Parameters<typeof institutes.insertOne>[0])

    if (!result.insertedId) {
      return { success: false, error: 'Failed to create profile' }
    }

    revalidatePath('/institute/dashboard')

    return { success: true, data: { profileId: result.insertedId.toString() } }
  } catch (error) {
    console.error('Error creating institute profile:', error)
    return { success: false, error: 'Failed to create profile' }
  }
}

export async function getInstituteProfile(
  userId: string
): Promise<ActionResponse<SerializedInstituteProfile>> {
  try {
    const institutes = await getInstituteProfilesCollection()

    const profile = await institutes.findOne({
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
    console.error('Error fetching institute profile:', error)
    return { success: false, error: 'Failed to fetch profile' }
  }
}

export async function createVacancy(
  data: VacancyInput
): Promise<ActionResponse<{ vacancyId: string }>> {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return { success: false, error: 'Unauthorized' }
    }

    // Get institute profile
    const institutes = await getInstituteProfilesCollection()
    const institute = await institutes.findOne({
      userId: new ObjectId(session.user.id),
    })

    if (!institute) {
      return { success: false, error: 'Institute profile not found' }
    }

    const validated = vacancySchema.safeParse(data)

    if (!validated.success) {
      return {
        success: false,
        error: 'Invalid form data',
        errors: validated.error.flatten().fieldErrors,
      }
    }

    const vacancies = await getVacanciesCollection()

    const result = await vacancies.insertOne({
      instituteId: institute._id,
      title: validated.data.title,
      description: validated.data.description,
      requiredSkills: validated.data.requiredSkills,
      duration: validated.data.duration,
      status: 'OPEN',
      createdAt: new Date(),
      updatedAt: new Date(),
    } as Parameters<typeof vacancies.insertOne>[0])

    if (!result.insertedId) {
      return { success: false, error: 'Failed to create vacancy' }
    }

    revalidatePath('/institute/vacancies')

    return { success: true, data: { vacancyId: result.insertedId.toString() } }
  } catch (error) {
    console.error('Error creating vacancy:', error)
    return { success: false, error: 'Failed to create vacancy' }
  }
}

export async function getInstituteVacancies(): Promise<ActionResponse<SerializedVacancy[]>> {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return { success: false, error: 'Unauthorized' }
    }

    const institutes = await getInstituteProfilesCollection()
    const institute = await institutes.findOne({
      userId: new ObjectId(session.user.id),
    })

    if (!institute) {
      return { success: false, error: 'Institute profile not found' }
    }

    const vacancies = await getVacanciesCollection()
    const vacancyList = await vacancies
      .find({ instituteId: institute._id })
      .sort({ createdAt: -1 })
      .toArray()

    return {
      success: true,
      data: vacancyList.map((v) => ({
        ...v,
        _id: v._id.toString(),
        instituteId: v.instituteId.toString(),
        createdAt: v.createdAt.toISOString(),
        updatedAt: v.updatedAt.toISOString(),
      })),
    }
  } catch (error) {
    console.error('Error fetching vacancies:', error)
    return { success: false, error: 'Failed to fetch vacancies' }
  }
}

export async function updateVacancyStatus(
  vacancyId: string,
  status: 'OPEN' | 'CLOSED' | 'FILLED'
): Promise<ActionResponse> {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return { success: false, error: 'Unauthorized' }
    }

    const vacancies = await getVacanciesCollection()

    const result = await vacancies.updateOne(
      { _id: new ObjectId(vacancyId) },
      { $set: { status, updatedAt: new Date() } }
    )

    if (result.modifiedCount === 0) {
      return { success: false, error: 'Vacancy not found' }
    }

    revalidatePath('/institute/vacancies')

    return { success: true }
  } catch (error) {
    console.error('Error updating vacancy status:', error)
    return { success: false, error: 'Failed to update vacancy' }
  }
}

export async function updateInstituteProfile(
  data: Partial<InstituteRegistrationInput>
): Promise<ActionResponse<SerializedInstituteProfile>> {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return { success: false, error: 'Unauthorized' }
    }

    const institutes = await getInstituteProfilesCollection()

    const profile = await institutes.findOne({
      userId: new ObjectId(session.user.id),
    })

    if (!profile) {
      return { success: false, error: 'Profile not found' }
    }

    // Validate partial data
    const validated = instituteRegistrationSchema.partial().safeParse(data)

    if (!validated.success) {
      return {
        success: false,
        error: 'Invalid form data',
        errors: validated.error.flatten().fieldErrors,
      }
    }

    const result = await institutes.findOneAndUpdate(
      { _id: profile._id },
      {
        $set: {
          ...validated.data,
          updatedAt: new Date(),
        },
      },
      { returnDocument: 'after' }
    )

    if (!result) {
      return { success: false, error: 'Failed to update profile' }
    }

    revalidatePath('/institute/dashboard')
    revalidatePath('/institute/edit')

    return {
      success: true,
      data: {
        ...result,
        _id: result._id.toString(),
        userId: result.userId.toString(),
        createdAt: result.createdAt.toISOString(),
        updatedAt: result.updatedAt.toISOString(),
      },
    }
  } catch (error) {
    console.error('Error updating institute profile:', error)
    return { success: false, error: 'Failed to update profile' }
  }
}
