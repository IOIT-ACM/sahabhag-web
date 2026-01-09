'use client'

import { useState, useEffect, useTransition } from 'react'
import Link from 'next/link'
import { getInstituteVacancies, updateVacancyStatus } from '@/app/actions/institute'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Spinner } from '@/components/shared/spinner'
import { formatDate } from '@/lib/utils'
import { toast } from 'sonner'
import { Plus, MoreHorizontal, Briefcase, Users, Clock, CheckCircle, XCircle } from 'lucide-react'
import type { SerializedVacancy, VacancyStatus } from '@/types/database'

export default function InstituteVacanciesPage() {
  const [vacancies, setVacancies] = useState<SerializedVacancy[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isPending, startTransition] = useTransition()
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    const fetchVacancies = async () => {
      const result = await getInstituteVacancies()
      if (result.success && result.data) {
        setVacancies(result.data)
      }
      setIsLoading(false)
    }

    fetchVacancies()
  }, [refreshKey])

  const handleStatusUpdate = (vacancyId: string, status: VacancyStatus) => {
    startTransition(async () => {
      const result = await updateVacancyStatus(vacancyId, status)
      if (result.success) {
        toast.success('Vacancy status updated')
        setRefreshKey((k) => k + 1)
      } else {
        toast.error(result.error ?? 'Failed to update status')
      }
    })
  }

  const getStatusBadge = (status: VacancyStatus) => {
    switch (status) {
      case 'OPEN':
        return <Badge variant="success">Open</Badge>
      case 'FILLED':
        return <Badge variant="default">Filled</Badge>
      case 'CLOSED':
        return <Badge variant="secondary">Closed</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  const openCount = vacancies.filter((v) => v.status === 'OPEN').length
  const filledCount = vacancies.filter((v) => v.status === 'FILLED').length
  const closedCount = vacancies.filter((v) => v.status === 'CLOSED').length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Vacancies</h1>
          <p className="text-muted-foreground">Manage your volunteer vacancies</p>
        </div>
        <Button asChild>
          <Link href="/institute/vacancies/new">
            <Plus className="mr-2 h-4 w-4" />
            Post Vacancy
          </Link>
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Briefcase className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{vacancies.length}</p>
                <p className="text-sm text-muted-foreground">Total</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/10">
                <Users className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-green-600">{openCount}</p>
                <p className="text-sm text-muted-foreground">Open</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10">
                <CheckCircle className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-blue-600">{filledCount}</p>
                <p className="text-sm text-muted-foreground">Filled</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-500/10">
                <XCircle className="h-5 w-5 text-gray-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-600">{closedCount}</p>
                <p className="text-sm text-muted-foreground">Closed</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Vacancies List */}
      <Card>
        <CardHeader>
          <CardTitle>All Vacancies</CardTitle>
          <CardDescription>Your posted volunteer positions</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Spinner size="lg" />
            </div>
          ) : vacancies.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Briefcase className="h-16 w-16 text-muted-foreground/50" />
              <h3 className="mt-4 text-lg font-semibold">No vacancies yet</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Post your first vacancy to start finding volunteers
              </p>
              <Button className="mt-6" asChild>
                <Link href="/institute/vacancies/new">
                  <Plus className="mr-2 h-4 w-4" />
                  Post Your First Vacancy
                </Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {vacancies.map((vacancy) => (
                <div
                  key={vacancy._id}
                  className="flex flex-col gap-4 rounded-lg border p-4 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div className="flex-1 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-semibold">{vacancy.title}</h3>
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {vacancy.description}
                        </p>
                      </div>
                      {getStatusBadge(vacancy.status)}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {vacancy.requiredSkills.map((skill) => (
                        <Badge key={skill} variant="outline" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {formatDate(vacancy.createdAt)}
                      </span>
                      {vacancy.duration && <span>Duration: {vacancy.duration}</span>}
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" disabled={isPending}>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {vacancy.status !== 'OPEN' && (
                        <DropdownMenuItem onClick={() => handleStatusUpdate(vacancy._id, 'OPEN')}>
                          Mark as Open
                        </DropdownMenuItem>
                      )}
                      {vacancy.status !== 'FILLED' && (
                        <DropdownMenuItem onClick={() => handleStatusUpdate(vacancy._id, 'FILLED')}>
                          Mark as Filled
                        </DropdownMenuItem>
                      )}
                      {vacancy.status !== 'CLOSED' && (
                        <DropdownMenuItem onClick={() => handleStatusUpdate(vacancy._id, 'CLOSED')}>
                          Close Vacancy
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
