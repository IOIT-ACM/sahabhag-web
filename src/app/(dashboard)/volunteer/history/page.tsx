import { requireVolunteer } from '@/lib/auth/utils'
import { getVolunteerProfile } from '@/app/actions/volunteer'
import { getVolunteerMatches } from '@/app/actions/match'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/utils'
import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  XCircle,
} from 'lucide-react'
import Link from 'next/link'
import type { MatchStatus } from '@/types/database'

export default async function VolunteerHistoryPage() {
  const user = await requireVolunteer()
  const profileResult = await getVolunteerProfile(user.id)

  if (!profileResult.success || !profileResult.data) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Please complete your profile first</p>
        <Button asChild className="mt-4">
          <Link href="/volunteer/onboarding">Complete Profile</Link>
        </Button>
      </div>
    )
  }

  const matchesResult = await getVolunteerMatches(profileResult.data._id)
  const matches = matchesResult.success ? matchesResult.data || [] : []

  const getStatusBadge = (status: MatchStatus) => {
    switch (status) {
      case 'ASSIGNED':
        return (
          <Badge className="bg-blue-100 text-blue-800">
            <Clock className="mr-1 h-3 w-3" />
            Active
          </Badge>
        )
      case 'COMPLETED':
        return (
          <Badge className="bg-green-100 text-green-800">
            <CheckCircle2 className="mr-1 h-3 w-3" />
            Completed
          </Badge>
        )
      case 'CANCELLED':
        return (
          <Badge variant="destructive">
            <XCircle className="mr-1 h-3 w-3" />
            Cancelled
          </Badge>
        )
    }
  }

  const activeMatches = matches.filter((m) => m.status === 'ASSIGNED')
  const completedMatches = matches.filter((m) => m.status === 'COMPLETED')
  const cancelledMatches = matches.filter((m) => m.status === 'CANCELLED')

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/volunteer/dashboard">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Assignment History</h1>
          <p className="text-muted-foreground mt-1">View all your past and current assignments</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Active Assignments
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-blue-600">{activeMatches.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Completed</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-green-600">{completedMatches.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Cancelled</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-gray-600">{cancelledMatches.length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Assignments List */}
      <Card>
        <CardHeader>
          <CardTitle>All Assignments</CardTitle>
          <CardDescription>
            {matches.length === 0
              ? 'No assignments yet'
              : `${matches.length} total assignment${matches.length !== 1 ? 's' : ''}`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {matches.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Calendar className="mx-auto h-12 w-12 mb-4 opacity-50" />
              <p>You haven&apos;t been assigned to any vacancies yet</p>
              <p className="text-sm mt-2">
                When an admin assigns you to a vacancy, it will appear here
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {matches.map((match) => (
                <div
                  key={match._id}
                  className="flex items-start justify-between p-4 border rounded-lg"
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold">{match.vacancyTitle || 'Unknown Vacancy'}</h3>
                      {getStatusBadge(match.status)}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Building2 className="h-4 w-4" />
                      {match.instituteName || 'Unknown Institute'}
                    </div>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span>Assigned: {formatDate(match.assignedAt)}</span>
                      {match.completedAt && <span>Completed: {formatDate(match.completedAt)}</span>}
                      {match.cancelledAt && <span>Cancelled: {formatDate(match.cancelledAt)}</span>}
                    </div>
                    {match.cancelReason && (
                      <p className="text-sm text-destructive">Reason: {match.cancelReason}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
