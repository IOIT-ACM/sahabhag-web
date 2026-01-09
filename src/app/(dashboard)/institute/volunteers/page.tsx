import { requireInstitute } from '@/lib/auth/utils'
import { getInstituteProfile } from '@/app/actions/institute'
import { getInstituteMatches } from '@/app/actions/match'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/utils'
import {
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  Clock,
  User,
  XCircle,
} from 'lucide-react'
import Link from 'next/link'
import type { MatchStatus } from '@/types/database'

export default async function InstituteVolunteersPage() {
  const user = await requireInstitute()
  const profileResult = await getInstituteProfile(user.id)

  if (!profileResult.success || !profileResult.data) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Please complete your profile first</p>
        <Button asChild className="mt-4">
          <Link href="/institute/onboarding">Complete Profile</Link>
        </Button>
      </div>
    )
  }

  const matchesResult = await getInstituteMatches(profileResult.data._id)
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

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/institute/dashboard">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Assigned Volunteers</h1>
          <p className="text-muted-foreground mt-1">
            View volunteers assigned to your vacancies
          </p>
        </div>
      </div>

      {/* Active Volunteers */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Currently Assigned
          </CardTitle>
          <CardDescription>
            {activeMatches.length === 0
              ? 'No active volunteers'
              : `${activeMatches.length} volunteer${activeMatches.length !== 1 ? 's' : ''} currently working with you`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {activeMatches.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <User className="mx-auto h-12 w-12 mb-4 opacity-50" />
              <p>No volunteers are currently assigned</p>
              <p className="text-sm mt-2">
                When a volunteer is assigned to your vacancy, their details will appear here
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {activeMatches.map((match) => (
                <div key={match._id} className="p-4 border rounded-lg bg-blue-50/50">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold text-lg">{match.volunteerName}</h3>
                        {getStatusBadge(match.status)}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Briefcase className="h-4 w-4" />
                        Assigned to: {match.vacancyTitle}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Since {formatDate(match.assignedAt)}
                      </p>
                    </div>
                  </div>
                  {match.notes && (
                    <p className="mt-3 text-sm text-muted-foreground border-t pt-3">
                      Note: {match.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* All Assignment History */}
      <Card>
        <CardHeader>
          <CardTitle>Assignment History</CardTitle>
          <CardDescription>
            {matches.length} total assignment{matches.length !== 1 ? 's' : ''}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {matches.length === 0 ? (
            <p className="text-center py-4 text-muted-foreground">No assignments yet</p>
          ) : (
            <div className="space-y-3">
              {matches.map((match) => (
                <div
                  key={match._id}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{match.volunteerName}</span>
                      {getStatusBadge(match.status)}
                    </div>
                    <p className="text-sm text-muted-foreground">{match.vacancyTitle}</p>
                  </div>
                  <div className="text-right text-xs text-muted-foreground">
                    <p>{formatDate(match.assignedAt)}</p>
                    {match.completedAt && <p className="text-green-600">✓ {formatDate(match.completedAt)}</p>}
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
