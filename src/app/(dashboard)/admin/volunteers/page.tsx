'use client'

import { useState, useEffect } from 'react'
import { getVolunteers } from '@/app/actions/admin'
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
import { Spinner } from '@/components/shared/spinner'
import { INDIAN_CITIES } from '@/lib/validations/volunteer'
import { formatDate } from '@/lib/utils'
import { Search, Filter, ChevronLeft, ChevronRight } from 'lucide-react'
import type { SerializedVolunteerProfile } from '@/types/database'

export default function AdminVolunteersPage() {
  const [volunteers, setVolunteers] = useState<SerializedVolunteerProfile[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [city, setCity] = useState<string>('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)

  useEffect(() => {
    async function fetchVolunteers() {
      setIsLoading(true)
      const result = await getVolunteers({
        page,
        limit: 10,
        search: search || undefined,
        city: city || undefined,
      })

      if (result.success && result.data) {
        setVolunteers(result.data.data)
        setTotalPages(result.data.totalPages)
        setTotal(result.data.total)
      }
      setIsLoading(false)
    }

    fetchVolunteers()
  }, [page, search, city])

  const handleSearch = (value: string) => {
    setSearch(value)
    setPage(1)
  }

  const handleCityFilter = (value: string) => {
    setCity(value === 'all' ? '' : value)
    setPage(1)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Volunteers</h1>
        <p className="text-muted-foreground">Manage registered volunteers</p>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by name or city..."
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={city || 'all'} onValueChange={handleCityFilter}>
              <SelectTrigger className="w-[180px]">
                <Filter className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Filter by city" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Cities</SelectItem>
                {INDIAN_CITIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      <Card>
        <CardHeader>
          <CardTitle>Volunteer List</CardTitle>
          <CardDescription>
            {total} volunteer{total !== 1 ? 's' : ''} found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Spinner size="lg" />
            </div>
          ) : volunteers.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              No volunteers found matching your criteria
            </div>
          ) : (
            <div className="space-y-4">
              {volunteers.map((volunteer) => (
                <div
                  key={volunteer._id}
                  className="flex flex-col gap-4 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{volunteer.fullName}</p>
                      <Badge variant={volunteer.isActive ? 'success' : 'secondary'}>
                        {volunteer.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {volunteer.city} • {volunteer.phone}
                    </p>
                    <div className="flex flex-wrap gap-1 pt-1">
                      {volunteer.skills.slice(0, 3).map((skill) => (
                        <Badge key={skill} variant="outline" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                      {volunteer.skills.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{volunteer.skills.length - 3} more
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Joined {formatDate(volunteer.createdAt)}
                  </div>
                </div>
              ))}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between pt-4">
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
                      <ChevronLeft className="h-4 w-4" />
                      Previous
                    </Button>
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
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
