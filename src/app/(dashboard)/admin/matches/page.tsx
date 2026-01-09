'use client'

import { useState, useEffect, useTransition } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Spinner } from '@/components/shared/spinner'
import { formatDate } from '@/lib/utils'
import { toast } from 'sonner'
import { getMatches, updateMatchStatus } from '@/app/actions/match'
import {
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  CheckCircle,
  XCircle,
  Users,
  Plus,
} from 'lucide-react'
import type { SerializedMatch, MatchStatus } from '@/types/database'
import Link from 'next/link'

export default function AdminMatchesPage() {
  const [matches, setMatches] = useState<SerializedMatch[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isPending, startTransition] = useTransition()
  const [status, setStatus] = useState<string>('all')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const limit = 10

  // Cancel dialog state
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false)
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null)
  const [cancelReason, setCancelReason] = useState('')

  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        setIsLoading(true)
        const result = await getMatches({
          status: status === 'all' ? undefined : status as MatchStatus,
          page,
          limit,
        })

        if (result.success && result.data) {
          setMatches(result.data.matches)
          setTotal(result.data.total)
        } else {
          toast.error(result.error || 'Failed to load matches')
        }
      } catch {
        toast.error('Failed to load matches')
      } finally {
        setIsLoading(false)
      }
    }
    fetchMatches()
  }, [page, status, limit, refreshKey])

  const handleComplete = async (matchId: string) => {
    startTransition(async () => {
      const result = await updateMatchStatus(matchId, 'COMPLETED')
      if (result.success) {
        toast.success('Match marked as completed')
        setRefreshKey((k) => k + 1)
      } else {
        toast.error(result.error || 'Failed to update match')
      }
    })
  }

  const handleCancelClick = (matchId: string) => {
    setSelectedMatchId(matchId)
    setCancelReason('')
    setCancelDialogOpen(true)
  }

  const handleCancelConfirm = async () => {
    if (!selectedMatchId) return

    startTransition(async () => {
      const result = await updateMatchStatus(selectedMatchId, 'CANCELLED', cancelReason)
      if (result.success) {
        toast.success('Match cancelled')
        setCancelDialogOpen(false)
        setRefreshKey((k) => k + 1)
      } else {
        toast.error(result.error || 'Failed to cancel match')
      }
    })
  }

  const getStatusBadge = (matchStatus: MatchStatus) => {
    switch (matchStatus) {
      case 'ASSIGNED':
        return <Badge className="bg-blue-100 text-blue-800">Active</Badge>
      case 'COMPLETED':
        return <Badge className="bg-green-100 text-green-800">Completed</Badge>
      case 'CANCELLED':
        return <Badge variant="destructive">Cancelled</Badge>
    }
  }

  const totalPages = Math.ceil(total / limit)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Match Management</h1>
          <p className="text-muted-foreground mt-1">
            Assign volunteers to vacancies and manage matches
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/matches/new">
            <Plus className="mr-2 h-4 w-4" />
            New Match
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filter Matches</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="ASSIGNED">Active</SelectItem>
                <SelectItem value="COMPLETED">Completed</SelectItem>
                <SelectItem value="CANCELLED">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      <Card>
        <CardHeader>
          <CardDescription>
            Showing {matches.length} of {total} matches
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Spinner size="lg" />
            </div>
          ) : matches.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Users className="mx-auto h-12 w-12 mb-4 opacity-50" />
              <p>No matches found</p>
              <Button asChild className="mt-4">
                <Link href="/admin/matches/new">Create First Match</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {matches.map((match) => (
                <div
                  key={match._id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold">{match.vacancyTitle || 'Unknown Vacancy'}</h3>
                      {getStatusBadge(match.status)}
                    </div>
                    <div className="text-sm text-muted-foreground space-y-1">
                      <p>
                        <span className="font-medium">Volunteer:</span> {match.volunteerName || 'Unknown'}
                      </p>
                      <p>
                        <span className="font-medium">Institute:</span> {match.instituteName || 'Unknown'}
                      </p>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      Assigned {formatDate(match.assignedAt)}
                      {match.completedAt && ` • Completed ${formatDate(match.completedAt)}`}
                      {match.cancelledAt && ` • Cancelled ${formatDate(match.cancelledAt)}`}
                    </p>
                    {match.cancelReason && (
                      <p className="text-xs text-destructive mt-1">
                        Reason: {match.cancelReason}
                      </p>
                    )}
                  </div>

                  {match.status === 'ASSIGNED' && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" disabled={isPending}>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleComplete(match._id)}>
                          <CheckCircle className="mr-2 h-4 w-4 text-green-600" />
                          Mark Completed
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleCancelClick(match._id)}
                          className="text-destructive"
                        >
                          <XCircle className="mr-2 h-4 w-4" />
                          Cancel Match
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-6 pt-4 border-t">
              <p className="text-sm text-muted-foreground">
                Page {page} of {totalPages}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                >
                  Next
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Cancel Confirmation Dialog */}
      <Dialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Match</DialogTitle>
            <DialogDescription>
              Are you sure you want to cancel this match? The volunteer will become available again
              and the vacancy will be reopened.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="reason">Reason (optional)</Label>
              <Textarea
                id="reason"
                placeholder="Enter reason for cancellation..."
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelDialogOpen(false)}>
              Keep Match
            </Button>
            <Button variant="destructive" onClick={handleCancelConfirm} disabled={isPending}>
              Cancel Match
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
