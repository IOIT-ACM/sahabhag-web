'use server'

import { ObjectId } from 'mongodb'
import { getAuditLogsCollection, getUsersCollection } from '@/lib/db/collections'
import { requireAdmin } from '@/lib/auth/utils'
import type { SerializedAuditLog } from '@/types/database'

interface ActionResponse<T = void> {
  success: boolean
  error?: string
  data?: T
}

export async function getAuditLogs(filters?: {
  action?: string
  targetType?: string
  page?: number
  limit?: number
}): Promise<ActionResponse<{ logs: SerializedAuditLog[]; total: number }>> {
  try {
    await requireAdmin()

    const auditLogs = await getAuditLogsCollection()
    const users = await getUsersCollection()

    const query: Record<string, unknown> = {}

    if (filters?.action) {
      query.action = { $regex: filters.action, $options: 'i' }
    }

    if (filters?.targetType) {
      query.targetType = filters.targetType
    }

    const page = filters?.page || 1
    const limit = filters?.limit || 20
    const skip = (page - 1) * limit

    const [logDocs, total] = await Promise.all([
      auditLogs.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray(),
      auditLogs.countDocuments(query),
    ])

    // Get admin emails
    const adminIds = [...new Set(logDocs.map((log) => log.adminId.toString()))]
    const adminUsers = await users
      .find({ _id: { $in: adminIds.map((id) => new ObjectId(id)) } })
      .toArray()
    const adminMap = new Map(adminUsers.map((u) => [u._id.toString(), u.email]))

    const serializedLogs: SerializedAuditLog[] = logDocs.map((doc) => ({
      _id: doc._id.toString(),
      adminId: doc.adminId.toString(),
      action: doc.action,
      targetType: doc.targetType,
      targetId: doc.targetId.toString(),
      previousValue: doc.previousValue,
      newValue: doc.newValue,
      ipAddress: doc.ipAddress,
      createdAt: doc.createdAt.toISOString(),
      updatedAt: doc.updatedAt.toISOString(),
      adminEmail: adminMap.get(doc.adminId.toString()),
    }))

    return { success: true, data: { logs: serializedLogs, total } }
  } catch (error) {
    console.error('Get audit logs error:', error)
    return { success: false, error: 'Failed to fetch audit logs' }
  }
}
