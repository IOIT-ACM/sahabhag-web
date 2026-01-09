'use server'

import { ObjectId } from 'mongodb'
import { revalidatePath } from 'next/cache'
import { getNotificationsCollection } from '@/lib/db/collections'
import { auth } from '@/lib/auth/config'
import type { SerializedNotification } from '@/types/database'

interface ActionResponse<T = void> {
  success: boolean
  error?: string
  data?: T
}

// Helper to serialize notification
function serializeNotification(doc: Record<string, unknown>): SerializedNotification {
  return {
    _id: doc._id?.toString() ?? '',
    userId: doc.userId?.toString() ?? '',
    type: doc.type as SerializedNotification['type'],
    title: doc.title as string,
    message: doc.message as string,
    isRead: doc.isRead as boolean,
    relatedId: doc.relatedId?.toString(),
    createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : String(doc.createdAt),
    updatedAt: doc.updatedAt instanceof Date ? doc.updatedAt.toISOString() : String(doc.updatedAt),
  }
}

// Get notifications for current user
export async function getNotifications(): Promise<ActionResponse<SerializedNotification[]>> {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return { success: false, error: 'Not authenticated' }
    }

    const notifications = await getNotificationsCollection()

    const docs = await notifications
      .find({ userId: new ObjectId(session.user.id) })
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray()

    return {
      success: true,
      data: docs.map((doc) => serializeNotification(doc as unknown as Record<string, unknown>)),
    }
  } catch (error) {
    console.error('Get notifications error:', error)
    return { success: false, error: 'Failed to fetch notifications' }
  }
}

// Get unread notification count
export async function getUnreadCount(): Promise<ActionResponse<number>> {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return { success: false, error: 'Not authenticated' }
    }

    const notifications = await getNotificationsCollection()

    const count = await notifications.countDocuments({
      userId: new ObjectId(session.user.id),
      isRead: false,
    })

    return { success: true, data: count }
  } catch (error) {
    console.error('Get unread count error:', error)
    return { success: false, error: 'Failed to fetch unread count' }
  }
}

// Mark notification as read
export async function markAsRead(notificationId: string): Promise<ActionResponse> {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return { success: false, error: 'Not authenticated' }
    }

    const notifications = await getNotificationsCollection()

    await notifications.updateOne(
      {
        _id: new ObjectId(notificationId),
        userId: new ObjectId(session.user.id),
      },
      { $set: { isRead: true, updatedAt: new Date() } }
    )

    revalidatePath('/notifications')

    return { success: true }
  } catch (error) {
    console.error('Mark as read error:', error)
    return { success: false, error: 'Failed to mark notification as read' }
  }
}

// Mark all notifications as read
export async function markAllAsRead(): Promise<ActionResponse> {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return { success: false, error: 'Not authenticated' }
    }

    const notifications = await getNotificationsCollection()

    await notifications.updateMany(
      {
        userId: new ObjectId(session.user.id),
        isRead: false,
      },
      { $set: { isRead: true, updatedAt: new Date() } }
    )

    revalidatePath('/notifications')

    return { success: true }
  } catch (error) {
    console.error('Mark all as read error:', error)
    return { success: false, error: 'Failed to mark all notifications as read' }
  }
}
