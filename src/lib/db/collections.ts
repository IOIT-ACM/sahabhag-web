import type { Collection } from 'mongodb'
import { getDb } from './mongodb'
import type {
  UserDocument,
  VolunteerProfileDocument,
  InstituteProfileDocument,
  VacancyDocument,
  ApplicationDocument,
  MatchDocument,
  NotificationDocument,
  AuditLogDocument,
} from '@/types/database'

// Collection getters with proper typing
export async function getUsersCollection(): Promise<Collection<UserDocument>> {
  const db = await getDb()
  return db.collection<UserDocument>('users')
}

export async function getVolunteerProfilesCollection(): Promise<
  Collection<VolunteerProfileDocument>
> {
  const db = await getDb()
  return db.collection<VolunteerProfileDocument>('volunteer_profiles')
}

export async function getInstituteProfilesCollection(): Promise<
  Collection<InstituteProfileDocument>
> {
  const db = await getDb()
  return db.collection<InstituteProfileDocument>('institute_profiles')
}

export async function getVacanciesCollection(): Promise<Collection<VacancyDocument>> {
  const db = await getDb()
  return db.collection<VacancyDocument>('vacancies')
}

export async function getApplicationsCollection(): Promise<Collection<ApplicationDocument>> {
  const db = await getDb()
  return db.collection<ApplicationDocument>('applications')
}

export async function getMatchesCollection(): Promise<Collection<MatchDocument>> {
  const db = await getDb()
  return db.collection<MatchDocument>('matches')
}

export async function getNotificationsCollection(): Promise<Collection<NotificationDocument>> {
  const db = await getDb()
  return db.collection<NotificationDocument>('notifications')
}

export async function getAuditLogsCollection(): Promise<Collection<AuditLogDocument>> {
  const db = await getDb()
  return db.collection<AuditLogDocument>('audit_logs')
}

// Create indexes for optimal query performance
export async function createIndexes(): Promise<void> {
  // Users collection indexes
  const users = await getUsersCollection()
  await users.createIndex({ email: 1 }, { unique: true })
  await users.createIndex({ role: 1 })

  // Volunteer profiles indexes
  const volunteers = await getVolunteerProfilesCollection()
  await volunteers.createIndex({ userId: 1 }, { unique: true })
  await volunteers.createIndex({ city: 1 })
  await volunteers.createIndex({ skills: 1 })
  await volunteers.createIndex({ city: 1, skills: 1 }) // Compound index for filtering
  await volunteers.createIndex({ isActive: 1 })
  await volunteers.createIndex({ createdAt: -1 })

  // Institute profiles indexes
  const institutes = await getInstituteProfilesCollection()
  await institutes.createIndex({ userId: 1 }, { unique: true })
  await institutes.createIndex({ city: 1 })
  await institutes.createIndex({ isVerified: 1 })
  await institutes.createIndex({ organizationType: 1 })

  // Vacancies indexes
  const vacancies = await getVacanciesCollection()
  await vacancies.createIndex({ instituteId: 1 })
  await vacancies.createIndex({ status: 1 })
  await vacancies.createIndex({ requiredSkills: 1 })
  await vacancies.createIndex({ createdAt: -1 })

  // Applications indexes
  const applications = await getApplicationsCollection()
  await applications.createIndex({ vacancyId: 1 })
  await applications.createIndex({ volunteerId: 1 })
  await applications.createIndex({ status: 1 })
  await applications.createIndex({ vacancyId: 1, volunteerId: 1 }, { unique: true })

  // Matches indexes
  const matches = await getMatchesCollection()
  await matches.createIndex({ vacancyId: 1 })
  await matches.createIndex({ volunteerId: 1 })
  await matches.createIndex({ instituteId: 1 })
  await matches.createIndex({ status: 1 })
  await matches.createIndex({ assignedAt: -1 })
  await matches.createIndex({ vacancyId: 1, volunteerId: 1 }, { unique: true })

  // Notifications indexes
  const notifications = await getNotificationsCollection()
  await notifications.createIndex({ userId: 1 })
  await notifications.createIndex({ userId: 1, isRead: 1 })
  await notifications.createIndex({ createdAt: -1 })

  // Audit logs indexes
  const auditLogs = await getAuditLogsCollection()
  await auditLogs.createIndex({ adminId: 1 })
  await auditLogs.createIndex({ targetType: 1, targetId: 1 })
  await auditLogs.createIndex({ createdAt: -1 })
}
