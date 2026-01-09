import { NextRequest, NextResponse } from 'next/server'
import { getVacanciesCollection, getInstituteProfilesCollection } from '@/lib/db/collections'
import { requireAdmin } from '@/lib/auth/utils'
import type { SerializedVacancy } from '@/types/database'

export async function GET(request: NextRequest) {
  try {
    await requireAdmin()

    const searchParams = request.nextUrl.searchParams
    const search = searchParams.get('search') || ''
    const status = searchParams.get('status') || ''
    const skill = searchParams.get('skill') || ''
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')

    const vacancies = await getVacanciesCollection()
    const institutes = await getInstituteProfilesCollection()

    // Build query
    const query: Record<string, unknown> = {}

    if (search) {
      query.title = { $regex: search, $options: 'i' }
    }

    if (status) {
      query.status = status
    }

    if (skill) {
      query.requiredSkills = skill
    }

    const skip = (page - 1) * limit

    const [vacancyDocs, total] = await Promise.all([
      vacancies.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray(),
      vacancies.countDocuments(query),
    ])

    // Populate institute names
    const serializedVacancies: (SerializedVacancy & { instituteName?: string })[] =
      await Promise.all(
        vacancyDocs.map(async (vacancy) => {
          const institute = await institutes.findOne({ _id: vacancy.instituteId })
          return {
            _id: vacancy._id.toString(),
            instituteId: vacancy.instituteId.toString(),
            title: vacancy.title,
            description: vacancy.description,
            requiredSkills: vacancy.requiredSkills,
            duration: vacancy.duration,
            status: vacancy.status,
            createdAt: vacancy.createdAt.toISOString(),
            updatedAt: vacancy.updatedAt.toISOString(),
            instituteName: institute?.instituteName,
          }
        })
      )

    return NextResponse.json({
      success: true,
      data: { vacancies: serializedVacancies, total },
    })
  } catch (error) {
    console.error('Get vacancies error:', error)
    return NextResponse.json({ success: false, error: 'Failed to fetch vacancies' }, { status: 500 })
  }
}
