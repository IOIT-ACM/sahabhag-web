'use client'

import { useState, useEffect, useTransition } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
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
import { Spinner } from '@/components/shared/spinner'
import { SKILLS } from '@/lib/validations/volunteer'
import { formatDate } from '@/lib/utils'
import { toast } from 'sonner'
import {
  Search,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  UserPlus,
  XCircle,
  RotateCcw,
  Briefcase,
} from 'lucide-react'
import type { SerializedVacancy, VacancyStatus } from '@/types/database'
import Link from 'next/link'

// Extended vacancy with institute name
interface VacancyWithInstitute extends SerializedVacancy {
  instituteName?: string
}

export default function AdminVacanciesPage() {
  const [vacancies, setVacancies] = useState<VacancyWithInstitute[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isPending, startTransition] = useTransition()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<string>('all')
  const [skill, setSkill] = useState<string>('all')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const limit = 10

  const [refreshKey, setRefreshKey] = useState(0)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    const fetchVacancies = async () => {
      try {
        setIsLoading(true)
        const params = new URLSearchParams()
        if (searchTerm) params.append('search', searchTerm)
        if (status && status !== 'all') params.append('status', status)
        if (skill && skill !== 'all') params.append('skill', skill)
        params.append('page', page.toString())
        params.append('limit', limit.toString())

        const response = await fetch(`/api/admin/vacancies?${params}`)
        const result = await response.json()

        if (result.success) {
          setVacancies(result.data.vacancies)
          setTotal(result.data.total)
        } else {
          toast.error(result.error || 'Failed to load vacancies')
        }
      } catch {
        toast.error('Failed to load vacancies')
      } finally {
        setIsLoading(false)
      }
    }
    fetchVacancies()
  }, [page, status, skill, limit, searchTerm, refreshKey])

  const handleSearch = () => {
    setPage(1)
    setSearchTerm(search)
  }

  const handleStatusChange = async (vacancyId: string, newStatus: VacancyStatus) => {
    startTransition(async () => {
      try {
        const response = await fetch(`/api/admin/vacancies/${vacancyId}/status`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: newStatus }),
        })
        const result = await response.json()

        if (result.success) {
          toast.success('Vacancy status updated')
          setRefreshKey((k) => k + 1)
        } else {
          toast.error(result.error || 'Failed to update status')
        }
      } catch {
        toast.error('Failed to update status')
      }
    })
  }

  const getStatusBadge = (vacancyStatus: VacancyStatus) => {
    switch (vacancyStatus) {
      case 'OPEN':
        return <Badge className="bg-green-100 text-green-800">Open</Badge>
      case 'FILLED':
        return <Badge className="bg-blue-100 text-blue-800">Assigned</Badge>
      case 'CLOSED':
        return <Badge variant="secondary">Closed</Badge>
    }
  }

  const totalPages = Math.ceil(total / limit)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Vacancies</h1>
        <p className="text-muted-foreground mt-1">
          Manage all vacancy listings and assign volunteers
        </p>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Search & Filter</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by title..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="pl-9"
              />
            </div>

            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger>
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="OPEN">Open</SelectItem>
                <SelectItem value="FILLED">Assigned</SelectItem>
                <SelectItem value="CLOSED">Closed</SelectItem>
              </SelectContent>
            </Select>

            <Select value={skill} onValueChange={setSkill}>
              <SelectTrigger>
                <SelectValue placeholder="All Skills" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Skills</SelectItem>
                {SKILLS.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button onClick={handleSearch}>Search</Button>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      <Card>
        <CardHeader>
          <CardDescription>
            Showing {vacancies.length} of {total} vacancies
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Spinner size="lg" />
            </div>
          ) : vacancies.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Briefcase className="mx-auto h-12 w-12 mb-4 opacity-50" />
              <p>No vacancies found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {vacancies.map((vacancy) => (
                <div
                  key={vacancy._id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold">{vacancy.title}</h3>
                      {getStatusBadge(vacancy.status)}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {vacancy.instituteName || 'Unknown Institute'}
                    </p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {vacancy.requiredSkills.slice(0, 3).map((s) => (
                        <Badge key={s} variant="outline" className="text-xs">
                          {s}
                        </Badge>
                      ))}
                      {vacancy.requiredSkills.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{vacancy.requiredSkills.length - 3}
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Posted {formatDate(vacancy.createdAt)}
                    </p>
                  </div>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" disabled={isPending}>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {vacancy.status === 'OPEN' && (
                        <DropdownMenuItem asChild>
                          <Link href={`/admin/matches/new?vacancyId=${vacancy._id}`}>
                            <UserPlus className="mr-2 h-4 w-4" />
                            Assign Volunteer
                          </Link>
                        </DropdownMenuItem>
                      )}
                      {vacancy.status === 'OPEN' && (
                        <DropdownMenuItem onClick={() => handleStatusChange(vacancy._id, 'CLOSED')}>
                          <XCircle className="mr-2 h-4 w-4" />
                          Close Vacancy
                        </DropdownMenuItem>
                      )}
                      {vacancy.status === 'CLOSED' && (
                        <DropdownMenuItem onClick={() => handleStatusChange(vacancy._id, 'OPEN')}>
                          <RotateCcw className="mr-2 h-4 w-4" />
                          Reopen Vacancy
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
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
    </div>
  )
}
