import { NextRequest, NextResponse } from 'next/server'
import { ObjectId } from 'mongodb'
import { getVacanciesCollection, getAuditLogsCollection } from '@/lib/db/collections'
import { requireAdmin } from '@/lib/auth/utils'
import type { VacancyStatus } from '@/types/database'

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin()
    const { id } = await params
    const { status } = (await request.json()) as { status: VacancyStatus }

    if (!['OPEN', 'CLOSED', 'FILLED'].includes(status)) {
      return NextResponse.json({ success: false, error: 'Invalid status' }, { status: 400 })
    }

    const vacancies = await getVacanciesCollection()
    const auditLogs = await getAuditLogsCollection()

    const vacancy = await vacancies.findOne({ _id: new ObjectId(id) })

    if (!vacancy) {
      return NextResponse.json({ success: false, error: 'Vacancy not found' }, { status: 404 })
    }

    const previousStatus = vacancy.status
    const now = new Date()

    await vacancies.updateOne({ _id: new ObjectId(id) }, { $set: { status, updatedAt: now } })

    // Audit log
    await auditLogs.insertOne({
      _id: new ObjectId(),
      adminId: new ObjectId(admin.id),
      action: 'UPDATE_VACANCY_STATUS',
      targetType: 'VACANCY',
      targetId: new ObjectId(id),
      previousValue: { status: previousStatus },
      newValue: { status },
      createdAt: now,
      updatedAt: now,
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Update vacancy status error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update vacancy status' },
      { status: 500 }
    )
  }
}
