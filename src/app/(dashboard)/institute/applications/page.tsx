'use client'

import { useState, useEffect, useTransition } from 'react'
import { toast } from 'sonner'
import { getInstituteApplications, acceptApplication, rejectApplication } from '@/app/actions/application'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Briefcase,
  MessageSquare,
} from 'lucide-react'
import type { SerializedApplication } from '@/types/database'
import { formatDate } from '@/lib/utils'

type ApplicationStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED'

export default function InstituteApplicationsPage() {
  const [applications, setApplications] = useState<SerializedApplication[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [status, setStatus] = useState<string>('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [refreshKey, setRefreshKey] = useState(0)
  const [isPending, startTransition] = useTransition()
  const [selectedApplication, setSelectedApplication] = useState<SerializedApplication | null>(null)
  const [actionType, setActionType] = useState<'accept' | 'reject' | null>(null)
  const limit = 15

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        setIsLoading(true)
        const result = await getInstituteApplications({
          status: status as ApplicationStatus | undefined,
          page,
          limit,
        })

        if (result.success && result.data) {
          setApplications(result.data.applications)
          setTotal(result.data.total)
        } else {
          toast.error(result.error || 'Failed to load applications')
        }
      } catch {
        toast.error('Failed to load applications')
      } finally {
        setIsLoading(false)
      }
    }

    fetchApplications()
  }, [page, status, limit, refreshKey])

  const handleStatusChange = (value: string) => {
    setStatus(value === 'all' ? '' : value)
    setPage(1)
  }

  const handleAction = (application: SerializedApplication, action: 'accept' | 'reject') => {
    setSelectedApplication(application)
    setActionType(action)
  }

  const confirmAction = () => {
    if (!selectedApplication || !actionType) return

    startTransition(async () => {
      const action = actionType === 'accept' ? acceptApplication : rejectApplication
      const result = await action(selectedApplication._id)

      if (result.success) {
        toast.success(
          actionType === 'accept'
            ? 'Application accepted! Volunteer has been assigned.'
            : 'Application rejected'
        )
        setRefreshKey((k) => k + 1)
      } else {
        toast.error(result.error || `Failed to ${actionType} application`)
      }

      setSelectedApplication(null)
      setActionType(null)
    })
  }

  const getStatusBadge = (appStatus: ApplicationStatus) => {
    switch (appStatus) {
      case 'PENDING':
        return (
          <Badge className="bg-yellow-100 text-yellow-800">
            <Clock className="mr-1 h-3 w-3" />
            Pending
          </Badge>
        )
      case 'ACCEPTED':
        return (
          <Badge className="bg-green-100 text-green-800">
            <CheckCircle2 className="mr-1 h-3 w-3" />
            Accepted
          </Badge>
        )
      case 'REJECTED':
        return (
          <Badge className="bg-red-100 text-red-800">
            <XCircle className="mr-1 h-3 w-3" />
            Rejected
          </Badge>
        )
    }
  }

  const totalPages = Math.ceil(total / limit)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Applications</h1>
        <p className="text-muted-foreground">
          Review and manage volunteer applications for your vacancies
        </p>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Users className="h-5 w-5" />
            Filter Applications
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <div className="w-[200px]">
              <Select value={status || 'all'} onValueChange={handleStatusChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="ACCEPTED">Accepted</SelectItem>
                  <SelectItem value="REJECTED">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results Summary */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {total} {total === 1 ? 'application' : 'applications'} found
        </p>
      </div>

      {/* Applications Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="h-12 w-12 rounded-full" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-3 w-1/4" />
                  </div>
                  <Skeleton className="h-8 w-20" />
                </div>
              ))}
            </div>
          ) : applications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16">
              <Users className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold">No applications yet</h3>
              <p className="text-muted-foreground text-center mt-1">
                {status
                  ? 'No applications match your filter.'
                  : 'Applications from volunteers will appear here.'}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Volunteer</TableHead>
                  <TableHead>Vacancy</TableHead>
                  <TableHead>Skills</TableHead>
                  <TableHead>Applied</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {applications.map((application) => (
                  <TableRow key={application._id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{application.volunteerName}</p>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {application.volunteerCity}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Briefcase className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{application.vacancyTitle}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1 max-w-[200px]">
                        {application.volunteerSkills?.slice(0, 3).map((skill) => (
                          <Badge key={skill} variant="outline" className="text-xs">
                            {skill}
                          </Badge>
                        ))}
                        {(application.volunteerSkills?.length ?? 0) > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{(application.volunteerSkills?.length ?? 0) - 3}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground">
                        {formatDate(application.createdAt)}
                      </span>
                    </TableCell>
                    <TableCell>{getStatusBadge(application.status)}</TableCell>
                    <TableCell className="text-right">
                      {application.status === 'PENDING' ? (
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-green-600 hover:text-green-700 hover:bg-green-50"
                            onClick={() => handleAction(application, 'accept')}
                          >
                            <CheckCircle2 className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            onClick={() => handleAction(application, 'reject')}
                          >
                            <XCircle className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <span className="text-sm text-muted-foreground">-</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>
          <span className="text-sm text-muted-foreground px-4">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Confirmation Dialog */}
      <Dialog open={!!selectedApplication && !!actionType} onOpenChange={() => {
        setSelectedApplication(null)
        setActionType(null)
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {actionType === 'accept' ? 'Accept Application?' : 'Reject Application?'}
            </DialogTitle>
            <DialogDescription>
              {actionType === 'accept' ? (
                <>
                  This will assign <strong>{selectedApplication?.volunteerName}</strong> to{' '}
                  <strong>{selectedApplication?.vacancyTitle}</strong>. The volunteer will be
                  notified of their assignment.
                </>
              ) : (
                <>
                  This will reject the application from{' '}
                  <strong>{selectedApplication?.volunteerName}</strong>. The volunteer will be
                  notified.
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          {selectedApplication?.message && (
            <div className="bg-muted rounded-lg p-4">
              <p className="text-sm font-medium flex items-center gap-2 mb-2">
                <MessageSquare className="h-4 w-4" />
                Application Message
              </p>
              <p className="text-sm text-muted-foreground">{selectedApplication.message}</p>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setSelectedApplication(null)
                setActionType(null)
              }}
            >
              Cancel
            </Button>
            <Button
              variant={actionType === 'accept' ? 'default' : 'destructive'}
              onClick={confirmAction}
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : actionType === 'accept' ? (
                <>
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  Accept & Assign
                </>
              ) : (
                <>
                  <XCircle className="mr-2 h-4 w-4" />
                  Reject
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
