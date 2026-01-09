import { NextRequest, NextResponse } from 'next/server'
import { getVolunteerProfilesCollection, getInstituteProfilesCollection, getVacanciesCollection, getMatchesCollection } from '@/lib/db/collections'
import { requireAdmin } from '@/lib/auth/utils'

export async function GET(request: NextRequest) {
  try {
    await requireAdmin()

    const searchParams = request.nextUrl.searchParams
    const type = searchParams.get('type') || 'volunteers'
    const format = searchParams.get('format') || 'csv'

    let data: Record<string, unknown>[] = []
    let filename = ''

    switch (type) {
      case 'volunteers': {
        const volunteers = await getVolunteerProfilesCollection()
        const docs = await volunteers.find({ isActive: true }).toArray()
        data = docs.map((doc) => ({
          Name: doc.fullName,
          Phone: doc.phone,
          City: doc.city,
          Skills: doc.skills.join(', '),
          Availability: doc.availability,
          Status: doc.status,
          'Joined Date': doc.createdAt.toISOString().split('T')[0],
        }))
        filename = 'volunteers'
        break
      }
      case 'institutes': {
        const institutes = await getInstituteProfilesCollection()
        const docs = await institutes.find({ isActive: true }).toArray()
        data = docs.map((doc) => ({
          'Institute Name': doc.instituteName,
          'Contact Person': doc.contactPerson,
          Phone: doc.phone,
          City: doc.city,
          Address: doc.address,
          'Organization Type': doc.organizationType,
          Verified: doc.isVerified ? 'Yes' : 'No',
          'Joined Date': doc.createdAt.toISOString().split('T')[0],
        }))
        filename = 'institutes'
        break
      }
      case 'vacancies': {
        const vacancies = await getVacanciesCollection()
        const institutes = await getInstituteProfilesCollection()
        const vacancyDocs = await vacancies.find({}).toArray()
        
        data = await Promise.all(
          vacancyDocs.map(async (doc) => {
            const institute = await institutes.findOne({ _id: doc.instituteId })
            return {
              Title: doc.title,
              Institute: institute?.instituteName || 'Unknown',
              Status: doc.status,
              'Required Skills': doc.requiredSkills.join(', '),
              Duration: doc.duration || 'Not specified',
              'Posted Date': doc.createdAt.toISOString().split('T')[0],
            }
          })
        )
        filename = 'vacancies'
        break
      }
      case 'matches': {
        const matches = await getMatchesCollection()
        const volunteers = await getVolunteerProfilesCollection()
        const institutes = await getInstituteProfilesCollection()
        const vacancies = await getVacanciesCollection()
        const matchDocs = await matches.find({}).toArray()

        data = await Promise.all(
          matchDocs.map(async (doc) => {
            const [volunteer, institute, vacancy] = await Promise.all([
              volunteers.findOne({ _id: doc.volunteerId }),
              institutes.findOne({ _id: doc.instituteId }),
              vacancies.findOne({ _id: doc.vacancyId }),
            ])
            return {
              'Volunteer Name': volunteer?.fullName || 'Unknown',
              Institute: institute?.instituteName || 'Unknown',
              Vacancy: vacancy?.title || 'Unknown',
              Status: doc.status,
              'Assigned Date': doc.assignedAt.toISOString().split('T')[0],
              'Completed Date': doc.completedAt?.toISOString().split('T')[0] || '',
            }
          })
        )
        filename = 'matches'
        break
      }
      default:
        return NextResponse.json({ success: false, error: 'Invalid export type' }, { status: 400 })
    }

    if (format === 'csv') {
      // Generate CSV
      if (data.length === 0) {
        return NextResponse.json({ success: false, error: 'No data to export' }, { status: 404 })
      }

      const firstRow = data[0]!
      const headers = Object.keys(firstRow)
      const csvRows = [
        headers.join(','),
        ...data.map((row) =>
          headers
            .map((header) => {
              const value = String(row[header] || '')
              // Escape quotes and wrap in quotes if contains comma
              if (value.includes(',') || value.includes('"')) {
                return `"${value.replace(/"/g, '""')}"`
              }
              return value
            })
            .join(',')
        ),
      ]
      const csvContent = csvRows.join('\n')

      return new NextResponse(csvContent, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="${filename}-${new Date().toISOString().split('T')[0]}.csv"`,
        },
      })
    } else if (format === 'json') {
      return NextResponse.json({ success: true, data })
    }

    return NextResponse.json({ success: false, error: 'Invalid format' }, { status: 400 })
  } catch (error) {
    console.error('Export error:', error)
    return NextResponse.json({ success: false, error: 'Failed to export data' }, { status: 500 })
  }
}
