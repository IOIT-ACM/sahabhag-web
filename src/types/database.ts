import type { ObjectId } from 'mongodb'

// User Roles
export type UserRole = 'ADMIN' | 'VOLUNTEER' | 'INSTITUTE'

// Vacancy Status
export type VacancyStatus = 'OPEN' | 'CLOSED' | 'FILLED'

// Match Status (lifecycle: Assigned -> Completed/Cancelled)
export type MatchStatus = 'ASSIGNED' | 'COMPLETED' | 'CANCELLED'

// Volunteer Status
export type VolunteerStatus = 'AVAILABLE' | 'ASSIGNED' | 'INACTIVE'

// Organization Types
export type OrganizationType = 'NGO' | 'School' | 'Skill Center'

// Notification Types
export type NotificationType = 'MATCH_ASSIGNED' | 'MATCH_COMPLETED' | 'MATCH_CANCELLED' | 'PROFILE_UPDATE' | 'VACANCY_UPDATE'

// Base document interface with common fields
export interface BaseDocument {
  _id: ObjectId
  createdAt: Date
  updatedAt: Date
  isDeleted?: boolean // Soft delete flag
  deletedAt?: Date
}

// User Document
export interface UserDocument extends BaseDocument {
  email: string
  password: string
  role: UserRole
  emailVerified?: Date | null
  image?: string | null
  isActive: boolean // For deactivating users
}

// Volunteer Profile Document
export interface VolunteerProfileDocument extends BaseDocument {
  userId: ObjectId
  fullName: string
  phone: string
  city: string
  skills: string[]
  availability: string
  bio?: string
  status: VolunteerStatus
  isActive: boolean
}

// Institute Profile Document
export interface InstituteProfileDocument extends BaseDocument {
  userId: ObjectId
  instituteName: string
  contactPerson: string
  phone: string
  address: string
  city: string
  organizationType: OrganizationType
  isVerified: boolean
  isActive: boolean
}

// Vacancy Document
export interface VacancyDocument extends BaseDocument {
  instituteId: ObjectId
  title: string
  description: string
  requiredSkills: string[]
  duration?: string
  status: VacancyStatus
}

// Match Document - Core matching system
export interface MatchDocument extends BaseDocument {
  vacancyId: ObjectId
  volunteerId: ObjectId
  instituteId: ObjectId
  status: MatchStatus
  assignedBy: ObjectId // Admin who made the match
  assignedAt: Date
  completedAt?: Date
  cancelledAt?: Date
  cancelReason?: string
  notes?: string
}

// Notification Document
export interface NotificationDocument extends BaseDocument {
  userId: ObjectId
  type: NotificationType
  title: string
  message: string
  isRead: boolean
  relatedId?: ObjectId // Related match/vacancy/profile ID
}

// Audit Log Document - Track admin actions
export interface AuditLogDocument extends BaseDocument {
  adminId: ObjectId
  action: string
  targetType: 'USER' | 'VOLUNTEER' | 'INSTITUTE' | 'VACANCY' | 'MATCH'
  targetId: ObjectId
  previousValue?: Record<string, unknown>
  newValue?: Record<string, unknown>
  ipAddress?: string
}

// Application Document (for volunteer applications to vacancies)
export interface ApplicationDocument extends BaseDocument {
  vacancyId: ObjectId
  volunteerId: ObjectId
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED'
  message?: string
}

// Auth.js Required Collections
export interface AccountDocument {
  _id: ObjectId
  userId: ObjectId
  type: string
  provider: string
  providerAccountId: string
  refresh_token?: string
  access_token?: string
  expires_at?: number
  token_type?: string
  scope?: string
  id_token?: string
  session_state?: string
}

export interface SessionDocument {
  _id: ObjectId
  sessionToken: string
  userId: ObjectId
  expires: Date
}

export interface VerificationTokenDocument {
  _id: ObjectId
  identifier: string
  token: string
  expires: Date
}

// Serialized versions for client-side use (ObjectId converted to string)
export interface SerializedVolunteerProfile
  extends Omit<VolunteerProfileDocument, '_id' | 'userId' | 'createdAt' | 'updatedAt'> {
  _id: string
  userId: string
  createdAt: string
  updatedAt: string
}

export interface SerializedInstituteProfile
  extends Omit<InstituteProfileDocument, '_id' | 'userId' | 'createdAt' | 'updatedAt'> {
  _id: string
  userId: string
  createdAt: string
  updatedAt: string
}

export interface SerializedVacancy
  extends Omit<VacancyDocument, '_id' | 'instituteId' | 'createdAt' | 'updatedAt'> {
  _id: string
  instituteId: string
  createdAt: string
  updatedAt: string
}

// Extended vacancy with institute info for volunteer opportunities view
export interface SerializedVacancyWithInstitute extends SerializedVacancy {
  instituteName: string
  instituteCity: string
  organizationType: string
}

export interface SerializedUser
  extends Omit<UserDocument, '_id' | 'password' | 'createdAt' | 'updatedAt'> {
  _id: string
  createdAt: string
  updatedAt: string
}

// Serialized Match for client-side
export interface SerializedMatch
  extends Omit<MatchDocument, '_id' | 'vacancyId' | 'volunteerId' | 'instituteId' | 'assignedBy' | 'createdAt' | 'updatedAt' | 'assignedAt' | 'completedAt' | 'cancelledAt'> {
  _id: string
  vacancyId: string
  volunteerId: string
  instituteId: string
  assignedBy: string
  createdAt: string
  updatedAt: string
  assignedAt: string
  completedAt?: string
  cancelledAt?: string
  // Populated fields for display
  volunteerName?: string
  instituteName?: string
  vacancyTitle?: string
}

// Serialized Notification for client-side
export interface SerializedNotification
  extends Omit<NotificationDocument, '_id' | 'userId' | 'relatedId' | 'createdAt' | 'updatedAt'> {
  _id: string
  userId: string
  relatedId?: string
  createdAt: string
  updatedAt: string
}

// Serialized Audit Log for client-side
export interface SerializedAuditLog
  extends Omit<AuditLogDocument, '_id' | 'adminId' | 'targetId' | 'createdAt' | 'updatedAt'> {
  _id: string
  adminId: string
  targetId: string
  createdAt: string
  updatedAt: string
  adminEmail?: string
}

// Serialized Application for client-side
export interface SerializedApplication
  extends Omit<ApplicationDocument, '_id' | 'vacancyId' | 'volunteerId' | 'createdAt' | 'updatedAt'> {
  _id: string
  vacancyId: string
  volunteerId: string
  createdAt: string
  updatedAt: string
  // Populated fields for display
  volunteerName?: string
  volunteerCity?: string
  volunteerSkills?: string[]
  vacancyTitle?: string
}
