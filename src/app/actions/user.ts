'use server'

import { ObjectId } from 'mongodb'
import { revalidatePath } from 'next/cache'
import {
  getUsersCollection,
  getVolunteerProfilesCollection,
  getInstituteProfilesCollection,
  getAuditLogsCollection,
} from '@/lib/db/collections'
import { requireAdmin } from '@/lib/auth/utils'
import type { SerializedUser } from '@/types/database'

interface ActionResponse<T = void> {
  success: boolean
  error?: string
  data?: T
}

// Get all users with pagination
export async function getUsers(filters?: {
  role?: string
  search?: string
  isActive?: boolean
  page?: number
  limit?: number
}): Promise<ActionResponse<{ users: SerializedUser[]; total: number }>> {
  try {
    await requireAdmin()

    const users = await getUsersCollection()

    const query: Record<string, unknown> = {}

    if (filters?.role) {
      query.role = filters.role
    }

    if (filters?.search) {
      query.email = { $regex: filters.search, $options: 'i' }
    }

    if (typeof filters?.isActive === 'boolean') {
      query.isActive = filters.isActive
    }

    const page = filters?.page || 1
    const limit = filters?.limit || 20
    const skip = (page - 1) * limit

    const [userDocs, total] = await Promise.all([
      users.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray(),
      users.countDocuments(query),
    ])

    const serializedUsers: SerializedUser[] = userDocs.map((doc) => ({
      _id: doc._id.toString(),
      email: doc.email,
      role: doc.role,
      emailVerified: doc.emailVerified || null,
      image: doc.image || null,
      isActive: doc.isActive ?? true,
      createdAt: doc.createdAt.toISOString(),
      updatedAt: doc.updatedAt.toISOString(),
    }))

    return { success: true, data: { users: serializedUsers, total } }
  } catch (error) {
    console.error('Get users error:', error)
    return { success: false, error: 'Failed to fetch users' }
  }
}

// Deactivate/Activate user
export async function toggleUserActive(
  userId: string,
  isActive: boolean
): Promise<ActionResponse> {
  try {
    const admin = await requireAdmin()

    const users = await getUsersCollection()
    const volunteers = await getVolunteerProfilesCollection()
    const institutes = await getInstituteProfilesCollection()
    const auditLogs = await getAuditLogsCollection()

    const user = await users.findOne({ _id: new ObjectId(userId) })

    if (!user) {
      return { success: false, error: 'User not found' }
    }

    // Prevent deactivating yourself
    if (userId === admin.id) {
      return { success: false, error: 'Cannot deactivate your own account' }
    }

    const now = new Date()

    // Update user
    await users.updateOne(
      { _id: new ObjectId(userId) },
      { $set: { isActive, updatedAt: now } }
    )

    // Also update associated profile
    if (user.role === 'VOLUNTEER') {
      await volunteers.updateOne(
        { userId: new ObjectId(userId) },
        { $set: { isActive, updatedAt: now } }
      )
    } else if (user.role === 'INSTITUTE') {
      await institutes.updateOne(
        { userId: new ObjectId(userId) },
        { $set: { isActive, updatedAt: now } }
      )
    }

    // Audit log
    await auditLogs.insertOne({
      _id: new ObjectId(),
      adminId: new ObjectId(admin.id),
      action: isActive ? 'ACTIVATE_USER' : 'DEACTIVATE_USER',
      targetType: 'USER',
      targetId: new ObjectId(userId),
      previousValue: { isActive: !isActive },
      newValue: { isActive },
      createdAt: now,
      updatedAt: now,
    })

    revalidatePath('/admin/users')
    revalidatePath('/admin/volunteers')
    revalidatePath('/admin/institutes')

    return { success: true }
  } catch (error) {
    console.error('Toggle user active error:', error)
    return { success: false, error: 'Failed to update user status' }
  }
}

// Update volunteer profile (admin override)
export async function adminUpdateVolunteerProfile(
  profileId: string,
  updates: {
    fullName?: string
    phone?: string
    city?: string
    skills?: string[]
    availability?: string
    bio?: string
  }
): Promise<ActionResponse> {
  try {
    const admin = await requireAdmin()

    const volunteers = await getVolunteerProfilesCollection()
    const auditLogs = await getAuditLogsCollection()

    const profile = await volunteers.findOne({ _id: new ObjectId(profileId) })

    if (!profile) {
      return { success: false, error: 'Profile not found' }
    }

    const now = new Date()

    await volunteers.updateOne(
      { _id: new ObjectId(profileId) },
      { $set: { ...updates, updatedAt: now } }
    )

    // Audit log
    await auditLogs.insertOne({
      _id: new ObjectId(),
      adminId: new ObjectId(admin.id),
      action: 'ADMIN_UPDATE_VOLUNTEER',
      targetType: 'VOLUNTEER',
      targetId: new ObjectId(profileId),
      previousValue: {
        fullName: profile.fullName,
        phone: profile.phone,
        city: profile.city,
      },
      newValue: updates,
      createdAt: now,
      updatedAt: now,
    })

    revalidatePath('/admin/volunteers')

    return { success: true }
  } catch (error) {
    console.error('Admin update volunteer error:', error)
    return { success: false, error: 'Failed to update profile' }
  }
}

// Update institute profile (admin override)
export async function adminUpdateInstituteProfile(
  profileId: string,
  updates: {
    instituteName?: string
    contactPerson?: string
    phone?: string
    address?: string
    city?: string
    isVerified?: boolean
  }
): Promise<ActionResponse> {
  try {
    const admin = await requireAdmin()

    const institutes = await getInstituteProfilesCollection()
    const auditLogs = await getAuditLogsCollection()

    const profile = await institutes.findOne({ _id: new ObjectId(profileId) })

    if (!profile) {
      return { success: false, error: 'Profile not found' }
    }

    const now = new Date()

    await institutes.updateOne(
      { _id: new ObjectId(profileId) },
      { $set: { ...updates, updatedAt: now } }
    )

    // Audit log
    await auditLogs.insertOne({
      _id: new ObjectId(),
      adminId: new ObjectId(admin.id),
      action: 'ADMIN_UPDATE_INSTITUTE',
      targetType: 'INSTITUTE',
      targetId: new ObjectId(profileId),
      previousValue: {
        instituteName: profile.instituteName,
        phone: profile.phone,
        isVerified: profile.isVerified,
      },
      newValue: updates,
      createdAt: now,
      updatedAt: now,
    })

    revalidatePath('/admin/institutes')

    return { success: true }
  } catch (error) {
    console.error('Admin update institute error:', error)
    return { success: false, error: 'Failed to update profile' }
  }
}
