'use server'

import { ObjectId } from 'mongodb'
import { revalidatePath } from 'next/cache'
import {
  getMatchesCollection,
  getVacanciesCollection,
  getVolunteerProfilesCollection,
  getNotificationsCollection,
  getAuditLogsCollection,
  getInstituteProfilesCollection,
} from '@/lib/db/collections'
import { requireAdmin } from '@/lib/auth/utils'
import type { MatchStatus, SerializedMatch } from '@/types/database'

interface ActionResponse<T = void> {
  success: boolean
  error?: string
  data?: T
}

// Helper to serialize match for client
function serializeMatch(match: Record<string, unknown>): SerializedMatch {
  return {
    _id: match._id?.toString() ?? '',
    vacancyId: match.vacancyId?.toString() ?? '',
    volunteerId: match.volunteerId?.toString() ?? '',
    instituteId: match.instituteId?.toString() ?? '',
    assignedBy: match.assignedBy?.toString() ?? '',
    status: match.status as MatchStatus,
    assignedAt: match.assignedAt instanceof Date ? match.assignedAt.toISOString() : String(match.assignedAt),
    completedAt: match.completedAt instanceof Date ? match.completedAt.toISOString() : undefined,
    cancelledAt: match.cancelledAt instanceof Date ? match.cancelledAt.toISOString() : undefined,
    cancelReason: match.cancelReason as string | undefined,
    notes: match.notes as string | undefined,
    createdAt: match.createdAt instanceof Date ? match.createdAt.toISOString() : String(match.createdAt),
    updatedAt: match.updatedAt instanceof Date ? match.updatedAt.toISOString() : String(match.updatedAt),
    volunteerName: match.volunteerName as string | undefined,
    instituteName: match.instituteName as string | undefined,
    vacancyTitle: match.vacancyTitle as string | undefined,
  }
}

// Create a match (assign volunteer to vacancy) - Admin only
export async function createMatch(
  vacancyId: string,
  volunteerId: string,
  notes?: string
): Promise<ActionResponse<SerializedMatch>> {
  try {
    const admin = await requireAdmin()

    const matches = await getMatchesCollection()
    const vacancies = await getVacanciesCollection()
    const volunteers = await getVolunteerProfilesCollection()
    const institutes = await getInstituteProfilesCollection()
    const notifications = await getNotificationsCollection()
    const auditLogs = await getAuditLogsCollection()

    // Validate vacancy exists and is open
    const vacancy = await vacancies.findOne({
      _id: new ObjectId(vacancyId),
      status: 'OPEN',
    })

    if (!vacancy) {
      return { success: false, error: 'Vacancy not found or not open' }
    }

    // Validate volunteer exists and is available
    const volunteer = await volunteers.findOne({
      _id: new ObjectId(volunteerId),
      status: 'AVAILABLE',
      isActive: true,
    })

    if (!volunteer) {
      return { success: false, error: 'Volunteer not found or not available' }
    }

    // Get institute for the vacancy
    const institute = await institutes.findOne({ _id: vacancy.instituteId })

    if (!institute) {
      return { success: false, error: 'Institute not found' }
    }

    // Check if match already exists
    const existingMatch = await matches.findOne({
      vacancyId: new ObjectId(vacancyId),
      volunteerId: new ObjectId(volunteerId),
    })

    if (existingMatch) {
      return { success: false, error: 'This volunteer is already matched to this vacancy' }
    }

    const now = new Date()

    // Create the match
    const result = await matches.insertOne({
      _id: new ObjectId(),
      vacancyId: new ObjectId(vacancyId),
      volunteerId: new ObjectId(volunteerId),
      instituteId: vacancy.instituteId,
      status: 'ASSIGNED',
      assignedBy: new ObjectId(admin.id),
      assignedAt: now,
      notes,
      createdAt: now,
      updatedAt: now,
    })

    // Update vacancy status to FILLED
    await vacancies.updateOne(
      { _id: new ObjectId(vacancyId) },
      { $set: { status: 'FILLED', updatedAt: now } }
    )

    // Update volunteer status to ASSIGNED
    await volunteers.updateOne(
      { _id: new ObjectId(volunteerId) },
      { $set: { status: 'ASSIGNED', updatedAt: now } }
    )

    // Create notifications
    // Notify volunteer
    await notifications.insertOne({
      _id: new ObjectId(),
      userId: volunteer.userId,
      type: 'MATCH_ASSIGNED',
      title: 'You have been assigned!',
      message: `You have been assigned to "${vacancy.title}" at ${institute.instituteName}`,
      isRead: false,
      relatedId: result.insertedId,
      createdAt: now,
      updatedAt: now,
    })

    // Notify institute
    await notifications.insertOne({
      _id: new ObjectId(),
      userId: institute.userId,
      type: 'MATCH_ASSIGNED',
      title: 'Volunteer assigned!',
      message: `${volunteer.fullName} has been assigned to your vacancy "${vacancy.title}"`,
      isRead: false,
      relatedId: result.insertedId,
      createdAt: now,
      updatedAt: now,
    })

    // Audit log
    await auditLogs.insertOne({
      _id: new ObjectId(),
      adminId: new ObjectId(admin.id),
      action: 'CREATE_MATCH',
      targetType: 'MATCH',
      targetId: result.insertedId,
      newValue: { vacancyId, volunteerId, status: 'ASSIGNED' },
      createdAt: now,
      updatedAt: now,
    })

    revalidatePath('/admin')
    revalidatePath('/admin/matches')
    revalidatePath('/admin/vacancies')
    revalidatePath('/volunteer/dashboard')
    revalidatePath('/institute/dashboard')

    const createdMatch = await matches.findOne({ _id: result.insertedId })

    return {
      success: true,
      data: serializeMatch({
        ...createdMatch,
        volunteerName: volunteer.fullName,
        instituteName: institute.instituteName,
        vacancyTitle: vacancy.title,
      }),
    }
  } catch (error) {
    console.error('Create match error:', error)
    return { success: false, error: 'Failed to create match' }
  }
}

// Update match status - Admin only
export async function updateMatchStatus(
  matchId: string,
  status: MatchStatus,
  reason?: string
): Promise<ActionResponse> {
  try {
    const admin = await requireAdmin()

    const matches = await getMatchesCollection()
    const vacancies = await getVacanciesCollection()
    const volunteers = await getVolunteerProfilesCollection()
    const notifications = await getNotificationsCollection()
    const auditLogs = await getAuditLogsCollection()

    const match = await matches.findOne({ _id: new ObjectId(matchId) })

    if (!match) {
      return { success: false, error: 'Match not found' }
    }

    const now = new Date()
    const updateData: Record<string, unknown> = {
      status,
      updatedAt: now,
    }

    if (status === 'COMPLETED') {
      updateData.completedAt = now
    } else if (status === 'CANCELLED') {
      updateData.cancelledAt = now
      updateData.cancelReason = reason
    }

    const previousStatus = match.status

    await matches.updateOne({ _id: new ObjectId(matchId) }, { $set: updateData })

    // If completed or cancelled, update vacancy and volunteer status
    if (status === 'COMPLETED' || status === 'CANCELLED') {
      // Reopen vacancy if cancelled
      if (status === 'CANCELLED') {
        await vacancies.updateOne(
          { _id: match.vacancyId },
          { $set: { status: 'OPEN', updatedAt: now } }
        )
      }

      // Make volunteer available again
      await volunteers.updateOne(
        { _id: match.volunteerId },
        { $set: { status: 'AVAILABLE', updatedAt: now } }
      )

      // Get volunteer and vacancy for notification
      const volunteer = await volunteers.findOne({ _id: match.volunteerId })
      const vacancy = await vacancies.findOne({ _id: match.vacancyId })

      if (volunteer && vacancy) {
        const notificationType = status === 'COMPLETED' ? 'MATCH_COMPLETED' : 'MATCH_CANCELLED'
        const title = status === 'COMPLETED' ? 'Assignment completed!' : 'Assignment cancelled'
        const message =
          status === 'COMPLETED'
            ? `Your assignment for "${vacancy.title}" has been marked as completed`
            : `Your assignment for "${vacancy.title}" has been cancelled${reason ? `: ${reason}` : ''}`

        // Notify volunteer
        await notifications.insertOne({
          _id: new ObjectId(),
          userId: volunteer.userId,
          type: notificationType,
          title,
          message,
          isRead: false,
          relatedId: new ObjectId(matchId),
          createdAt: now,
          updatedAt: now,
        })
      }
    }

    // Audit log
    await auditLogs.insertOne({
      _id: new ObjectId(),
      adminId: new ObjectId(admin.id),
      action: 'UPDATE_MATCH_STATUS',
      targetType: 'MATCH',
      targetId: new ObjectId(matchId),
      previousValue: { status: previousStatus },
      newValue: { status, reason },
      createdAt: now,
      updatedAt: now,
    })

    revalidatePath('/admin')
    revalidatePath('/admin/matches')
    revalidatePath('/admin/vacancies')
    revalidatePath('/volunteer/dashboard')
    revalidatePath('/institute/dashboard')

    return { success: true }
  } catch (error) {
    console.error('Update match status error:', error)
    return { success: false, error: 'Failed to update match status' }
  }
}

// Get all matches with filters - Admin only
export async function getMatches(filters?: {
  status?: MatchStatus
  volunteerId?: string
  instituteId?: string
  page?: number
  limit?: number
}): Promise<ActionResponse<{ matches: SerializedMatch[]; total: number }>> {
  try {
    await requireAdmin()

    const matches = await getMatchesCollection()
    const volunteers = await getVolunteerProfilesCollection()
    const institutes = await getInstituteProfilesCollection()
    const vacancies = await getVacanciesCollection()

    const query: Record<string, unknown> = {}

    if (filters?.status) {
      query.status = filters.status
    }

    if (filters?.volunteerId) {
      query.volunteerId = new ObjectId(filters.volunteerId)
    }

    if (filters?.instituteId) {
      query.instituteId = new ObjectId(filters.instituteId)
    }

    const page = filters?.page || 1
    const limit = filters?.limit || 20
    const skip = (page - 1) * limit

    const [matchDocs, total] = await Promise.all([
      matches.find(query).sort({ assignedAt: -1 }).skip(skip).limit(limit).toArray(),
      matches.countDocuments(query),
    ])

    // Populate volunteer, institute, and vacancy names
    const serializedMatches: SerializedMatch[] = await Promise.all(
      matchDocs.map(async (match) => {
        const [volunteer, institute, vacancy] = await Promise.all([
          volunteers.findOne({ _id: match.volunteerId }),
          institutes.findOne({ _id: match.instituteId }),
          vacancies.findOne({ _id: match.vacancyId }),
        ])

        return serializeMatch({
          ...match,
          volunteerName: volunteer?.fullName,
          instituteName: institute?.instituteName,
          vacancyTitle: vacancy?.title,
        })
      })
    )

    return { success: true, data: { matches: serializedMatches, total } }
  } catch (error) {
    console.error('Get matches error:', error)
    return { success: false, error: 'Failed to fetch matches' }
  }
}

// Get match history for a volunteer
export async function getVolunteerMatches(
  volunteerId: string
): Promise<ActionResponse<SerializedMatch[]>> {
  try {
    const matches = await getMatchesCollection()
    const institutes = await getInstituteProfilesCollection()
    const vacancies = await getVacanciesCollection()

    const matchDocs = await matches
      .find({ volunteerId: new ObjectId(volunteerId) })
      .sort({ assignedAt: -1 })
      .toArray()

    const serializedMatches: SerializedMatch[] = await Promise.all(
      matchDocs.map(async (match) => {
        const [institute, vacancy] = await Promise.all([
          institutes.findOne({ _id: match.instituteId }),
          vacancies.findOne({ _id: match.vacancyId }),
        ])

        return serializeMatch({
          ...match,
          instituteName: institute?.instituteName,
          vacancyTitle: vacancy?.title,
        })
      })
    )

    return { success: true, data: serializedMatches }
  } catch (error) {
    console.error('Get volunteer matches error:', error)
    return { success: false, error: 'Failed to fetch volunteer matches' }
  }
}

// Get matches for an institute's vacancies
export async function getInstituteMatches(
  instituteId: string
): Promise<ActionResponse<SerializedMatch[]>> {
  try {
    const matches = await getMatchesCollection()
    const volunteers = await getVolunteerProfilesCollection()
    const vacancies = await getVacanciesCollection()

    const matchDocs = await matches
      .find({ instituteId: new ObjectId(instituteId) })
      .sort({ assignedAt: -1 })
      .toArray()

    const serializedMatches: SerializedMatch[] = await Promise.all(
      matchDocs.map(async (match) => {
        const [volunteer, vacancy] = await Promise.all([
          volunteers.findOne({ _id: match.volunteerId }),
          vacancies.findOne({ _id: match.vacancyId }),
        ])

        return serializeMatch({
          ...match,
          volunteerName: volunteer?.fullName,
          vacancyTitle: vacancy?.title,
        })
      })
    )

    return { success: true, data: serializedMatches }
  } catch (error) {
    console.error('Get institute matches error:', error)
    return { success: false, error: 'Failed to fetch institute matches' }
  }
}

// Get analytics for admin dashboard
export async function getMatchAnalytics(): Promise<
  ActionResponse<{
    totalMatches: number
    activeMatches: number
    completedMatches: number
    cancelledMatches: number
  }>
> {
  try {
    await requireAdmin()

    const matches = await getMatchesCollection()

    const [total, active, completed, cancelled] = await Promise.all([
      matches.countDocuments({}),
      matches.countDocuments({ status: 'ASSIGNED' }),
      matches.countDocuments({ status: 'COMPLETED' }),
      matches.countDocuments({ status: 'CANCELLED' }),
    ])

    return {
      success: true,
      data: {
        totalMatches: total,
        activeMatches: active,
        completedMatches: completed,
        cancelledMatches: cancelled,
      },
    }
  } catch (error) {
    console.error('Get match analytics error:', error)
    return { success: false, error: 'Failed to fetch match analytics' }
  }
}
