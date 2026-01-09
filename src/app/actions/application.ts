'use server'

import { auth } from '@/lib/auth/config'
import {
  getApplicationsCollection,
  getVacanciesCollection,
  getVolunteerProfilesCollection,
  getInstituteProfilesCollection,
  getMatchesCollection,
  getNotificationsCollection,
} from '@/lib/db/collections'
import { ObjectId } from 'mongodb'
import { revalidatePath } from 'next/cache'
import type { ActionResponse } from './auth'
import type { SerializedApplication } from '@/types/database'

// Volunteer applies to a vacancy
export async function applyToVacancy(
  vacancyId: string,
  message?: string
): Promise<ActionResponse<{ applicationId: string }>> {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return { success: false, error: 'Unauthorized' }
    }

    // Get volunteer profile
    const volunteers = await getVolunteerProfilesCollection()
    const volunteer = await volunteers.findOne({
      userId: new ObjectId(session.user.id),
    })

    if (!volunteer) {
      return { success: false, error: 'Please complete your volunteer profile first' }
    }

    // Check if vacancy exists and is open
    const vacancies = await getVacanciesCollection()
    const vacancy = await vacancies.findOne({
      _id: new ObjectId(vacancyId),
      status: 'OPEN',
    })

    if (!vacancy) {
      return { success: false, error: 'Vacancy not found or is no longer accepting applications' }
    }

    // Check if already applied
    const applications = await getApplicationsCollection()
    const existingApplication = await applications.findOne({
      vacancyId: new ObjectId(vacancyId),
      volunteerId: volunteer._id,
    })

    if (existingApplication) {
      return { success: false, error: 'You have already applied to this opportunity' }
    }

    // Check if already matched to this vacancy
    const matches = await getMatchesCollection()
    const existingMatch = await matches.findOne({
      vacancyId: new ObjectId(vacancyId),
      volunteerId: volunteer._id,
      status: { $in: ['ASSIGNED', 'COMPLETED'] },
    })

    if (existingMatch) {
      return { success: false, error: 'You are already assigned to this opportunity' }
    }

    // Create application
    const result = await applications.insertOne({
      vacancyId: new ObjectId(vacancyId),
      volunteerId: volunteer._id,
      status: 'PENDING',
      message: message || undefined,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as Parameters<typeof applications.insertOne>[0])

    if (!result.insertedId) {
      return { success: false, error: 'Failed to submit application' }
    }

    // Get institute to send notification
    const institutes = await getInstituteProfilesCollection()
    const institute = await institutes.findOne({ _id: vacancy.instituteId })

    if (institute) {
      const notifications = await getNotificationsCollection()
      await notifications.insertOne({
        userId: institute.userId,
        type: 'VACANCY_UPDATE',
        title: 'New Application Received',
        message: `${volunteer.fullName} has applied for "${vacancy.title}"`,
        isRead: false,
        relatedId: result.insertedId,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as Parameters<typeof notifications.insertOne>[0])
    }

    revalidatePath('/volunteer/opportunities')

    return { success: true, data: { applicationId: result.insertedId.toString() } }
  } catch (error) {
    console.error('Error applying to vacancy:', error)
    return { success: false, error: 'Failed to submit application' }
  }
}

// Check if volunteer has applied to a vacancy
export async function hasAppliedToVacancy(vacancyId: string): Promise<ActionResponse<{ hasApplied: boolean; status?: string }>> {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return { success: false, error: 'Unauthorized' }
    }

    const volunteers = await getVolunteerProfilesCollection()
    const volunteer = await volunteers.findOne({
      userId: new ObjectId(session.user.id),
    })

    if (!volunteer) {
      return { success: true, data: { hasApplied: false } }
    }

    const applications = await getApplicationsCollection()
    const application = await applications.findOne({
      vacancyId: new ObjectId(vacancyId),
      volunteerId: volunteer._id,
    })

    if (application) {
      return { success: true, data: { hasApplied: true, status: application.status } }
    }

    // Also check if already matched
    const matches = await getMatchesCollection()
    const match = await matches.findOne({
      vacancyId: new ObjectId(vacancyId),
      volunteerId: volunteer._id,
      status: { $in: ['ASSIGNED', 'COMPLETED'] },
    })

    if (match) {
      return { success: true, data: { hasApplied: true, status: 'ASSIGNED' } }
    }

    return { success: true, data: { hasApplied: false } }
  } catch (error) {
    console.error('Error checking application status:', error)
    return { success: false, error: 'Failed to check application status' }
  }
}

// Get applications for a vacancy (for institutes)
export async function getVacancyApplications(
  vacancyId: string
): Promise<ActionResponse<SerializedApplication[]>> {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return { success: false, error: 'Unauthorized' }
    }

    // Verify institute owns this vacancy
    const institutes = await getInstituteProfilesCollection()
    const institute = await institutes.findOne({
      userId: new ObjectId(session.user.id),
    })

    if (!institute) {
      return { success: false, error: 'Institute profile not found' }
    }

    const vacancies = await getVacanciesCollection()
    const vacancy = await vacancies.findOne({
      _id: new ObjectId(vacancyId),
      instituteId: institute._id,
    })

    if (!vacancy) {
      return { success: false, error: 'Vacancy not found' }
    }

    const applications = await getApplicationsCollection()
    const applicationList = await applications
      .find({ vacancyId: new ObjectId(vacancyId) })
      .sort({ createdAt: -1 })
      .toArray()

    // Get volunteer details for each application
    const volunteers = await getVolunteerProfilesCollection()
    const volunteerIds = applicationList.map((a) => a.volunteerId)
    const volunteerList = await volunteers.find({ _id: { $in: volunteerIds } }).toArray()
    const volunteerMap = new Map(volunteerList.map((v) => [v._id.toString(), v]))

    const serializedApplications: SerializedApplication[] = applicationList.map((app) => {
      const volunteer = volunteerMap.get(app.volunteerId.toString())
      return {
        _id: app._id.toString(),
        vacancyId: app.vacancyId.toString(),
        volunteerId: app.volunteerId.toString(),
        status: app.status,
        message: app.message,
        createdAt: app.createdAt.toISOString(),
        updatedAt: app.updatedAt.toISOString(),
        volunteerName: volunteer?.fullName ?? 'Unknown',
        volunteerCity: volunteer?.city ?? '',
        volunteerSkills: volunteer?.skills ?? [],
        vacancyTitle: vacancy.title,
      }
    })

    return { success: true, data: serializedApplications }
  } catch (error) {
    console.error('Error fetching applications:', error)
    return { success: false, error: 'Failed to fetch applications' }
  }
}

// Institute accepts an application (creates a match)
export async function acceptApplication(
  applicationId: string
): Promise<ActionResponse> {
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

    // Get application
    const applications = await getApplicationsCollection()
    const application = await applications.findOne({
      _id: new ObjectId(applicationId),
    })

    if (!application) {
      return { success: false, error: 'Application not found' }
    }

    if (application.status !== 'PENDING') {
      return { success: false, error: 'Application has already been processed' }
    }

    // Verify institute owns the vacancy
    const vacancies = await getVacanciesCollection()
    const vacancy = await vacancies.findOne({
      _id: application.vacancyId,
      instituteId: institute._id,
    })

    if (!vacancy) {
      return { success: false, error: 'You do not have permission to accept this application' }
    }

    // Check if volunteer is already matched to this vacancy
    const matches = await getMatchesCollection()
    const existingMatch = await matches.findOne({
      vacancyId: application.vacancyId,
      volunteerId: application.volunteerId,
      status: { $in: ['ASSIGNED', 'COMPLETED'] },
    })

    if (existingMatch) {
      // Update application status to accepted anyway
      await applications.updateOne(
        { _id: application._id },
        { $set: { status: 'ACCEPTED', updatedAt: new Date() } }
      )
      return { success: false, error: 'Volunteer is already assigned to this vacancy' }
    }

    // Create match
    const matchResult = await matches.insertOne({
      vacancyId: application.vacancyId,
      volunteerId: application.volunteerId,
      instituteId: institute._id,
      status: 'ASSIGNED',
      assignedBy: new ObjectId(session.user.id),
      assignedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    } as Parameters<typeof matches.insertOne>[0])

    if (!matchResult.insertedId) {
      return { success: false, error: 'Failed to create match' }
    }

    // Update application status
    await applications.updateOne(
      { _id: application._id },
      { $set: { status: 'ACCEPTED', updatedAt: new Date() } }
    )

    // Get volunteer to send notification
    const volunteers = await getVolunteerProfilesCollection()
    const volunteer = await volunteers.findOne({ _id: application.volunteerId })

    if (volunteer) {
      const notifications = await getNotificationsCollection()
      await notifications.insertOne({
        userId: volunteer.userId,
        type: 'MATCH_ASSIGNED',
        title: 'Application Accepted!',
        message: `Your application for "${vacancy.title}" has been accepted. You are now assigned to this opportunity.`,
        isRead: false,
        relatedId: matchResult.insertedId,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as Parameters<typeof notifications.insertOne>[0])
    }

    revalidatePath('/institute/vacancies')
    revalidatePath('/volunteer/opportunities')
    revalidatePath('/volunteer/history')

    return { success: true }
  } catch (error) {
    console.error('Error accepting application:', error)
    return { success: false, error: 'Failed to accept application' }
  }
}

// Institute rejects an application
export async function rejectApplication(
  applicationId: string
): Promise<ActionResponse> {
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

    // Get application
    const applications = await getApplicationsCollection()
    const application = await applications.findOne({
      _id: new ObjectId(applicationId),
    })

    if (!application) {
      return { success: false, error: 'Application not found' }
    }

    if (application.status !== 'PENDING') {
      return { success: false, error: 'Application has already been processed' }
    }

    // Verify institute owns the vacancy
    const vacancies = await getVacanciesCollection()
    const vacancy = await vacancies.findOne({
      _id: application.vacancyId,
      instituteId: institute._id,
    })

    if (!vacancy) {
      return { success: false, error: 'You do not have permission to reject this application' }
    }

    // Update application status
    await applications.updateOne(
      { _id: application._id },
      { $set: { status: 'REJECTED', updatedAt: new Date() } }
    )

    // Get volunteer to send notification
    const volunteers = await getVolunteerProfilesCollection()
    const volunteer = await volunteers.findOne({ _id: application.volunteerId })

    if (volunteer) {
      const notifications = await getNotificationsCollection()
      await notifications.insertOne({
        userId: volunteer.userId,
        type: 'VACANCY_UPDATE',
        title: 'Application Update',
        message: `Your application for "${vacancy.title}" was not accepted at this time.`,
        isRead: false,
        relatedId: application._id,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as Parameters<typeof notifications.insertOne>[0])
    }

    revalidatePath('/institute/vacancies')

    return { success: true }
  } catch (error) {
    console.error('Error rejecting application:', error)
    return { success: false, error: 'Failed to reject application' }
  }
}

// Get all applications for institute's vacancies
export async function getInstituteApplications(params?: {
  status?: 'PENDING' | 'ACCEPTED' | 'REJECTED'
  page?: number
  limit?: number
}): Promise<ActionResponse<{ applications: SerializedApplication[]; total: number }>> {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return { success: false, error: 'Unauthorized' }
    }

    const page = params?.page ?? 1
    const limit = params?.limit ?? 20
    const skip = (page - 1) * limit

    // Get institute profile
    const institutes = await getInstituteProfilesCollection()
    const institute = await institutes.findOne({
      userId: new ObjectId(session.user.id),
    })

    if (!institute) {
      return { success: false, error: 'Institute profile not found' }
    }

    // Get all vacancies for this institute
    const vacancies = await getVacanciesCollection()
    const vacancyList = await vacancies.find({ instituteId: institute._id }).toArray()
    const vacancyIds = vacancyList.map((v) => v._id)
    const vacancyMap = new Map(vacancyList.map((v) => [v._id.toString(), v]))

    // Build filter
    const filter: Record<string, unknown> = { vacancyId: { $in: vacancyIds } }
    if (params?.status) {
      filter.status = params.status
    }

    const applications = await getApplicationsCollection()
    const [applicationList, total] = await Promise.all([
      applications.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray(),
      applications.countDocuments(filter),
    ])

    // Get volunteer details
    const volunteers = await getVolunteerProfilesCollection()
    const volunteerIds = applicationList.map((a) => a.volunteerId)
    const volunteerList = await volunteers.find({ _id: { $in: volunteerIds } }).toArray()
    const volunteerMap = new Map(volunteerList.map((v) => [v._id.toString(), v]))

    const serializedApplications: SerializedApplication[] = applicationList.map((app) => {
      const volunteer = volunteerMap.get(app.volunteerId.toString())
      const vacancy = vacancyMap.get(app.vacancyId.toString())
      return {
        _id: app._id.toString(),
        vacancyId: app.vacancyId.toString(),
        volunteerId: app.volunteerId.toString(),
        status: app.status,
        message: app.message,
        createdAt: app.createdAt.toISOString(),
        updatedAt: app.updatedAt.toISOString(),
        volunteerName: volunteer?.fullName ?? 'Unknown',
        volunteerCity: volunteer?.city ?? '',
        volunteerSkills: volunteer?.skills ?? [],
        vacancyTitle: vacancy?.title ?? 'Unknown Vacancy',
      }
    })

    return { success: true, data: { applications: serializedApplications, total } }
  } catch (error) {
    console.error('Error fetching institute applications:', error)
    return { success: false, error: 'Failed to fetch applications' }
  }
}
