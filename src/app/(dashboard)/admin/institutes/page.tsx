'use client'

import { useState, useEffect, useTransition } from 'react'
import { getInstitutes, verifyInstitute } from '@/app/actions/admin'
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
import { INDIAN_CITIES, ORGANIZATION_TYPES } from '@/lib/validations/institute'
import { formatDate } from '@/lib/utils'
import { toast } from 'sonner'
import { Search, ChevronLeft, ChevronRight, BadgeCheck } from 'lucide-react'
import type { SerializedInstituteProfile } from '@/types/database'

export default function AdminInstitutesPage() {
  const [institutes, setInstitutes] = useState<SerializedInstituteProfile[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isPending, startTransition] = useTransition()
  const [search, setSearch] = useState('')
  const [city, setCity] = useState<string>('')
  const [orgType, setOrgType] = useState<string>('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    const fetchInstitutes = async () => {
      setIsLoading(true)
      const result = await getInstitutes({
        page,
        limit: 10,
        search: search || undefined,
        city: city || undefined,
        organizationType: orgType || undefined,
      })

      if (result.success && result.data) {
        setInstitutes(result.data.data)
        setTotalPages(result.data.totalPages)
        setTotal(result.data.total)
      }
      setIsLoading(false)
    }

    fetchInstitutes()
  }, [page, search, city, orgType, refreshKey])

  const handleSearch = (value: string) => {
    setSearch(value)
    setPage(1)
  }

  const handleCityFilter = (value: string) => {
    setCity(value === 'all' ? '' : value)
    setPage(1)
  }

  const handleOrgTypeFilter = (value: string) => {
    setOrgType(value === 'all' ? '' : value)
    setPage(1)
  }

  const handleVerify = (instituteId: string) => {
    startTransition(async () => {
      const result = await verifyInstitute(instituteId)
      if (result.success) {
        toast.success('Institute verified successfully')
        setRefreshKey((k) => k + 1)
      } else {
        toast.error(result.error ?? 'Failed to verify institute')
      }
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Institutes</h1>
        <p className="text-muted-foreground">Manage and verify registered institutes</p>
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
            <Select value={orgType || 'all'} onValueChange={handleOrgTypeFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Organization type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {ORGANIZATION_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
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
          <CardTitle>Institute List</CardTitle>
          <CardDescription>
            {total} institute{total !== 1 ? 's' : ''} found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Spinner size="lg" />
            </div>
          ) : institutes.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              No institutes found matching your criteria
            </div>
          ) : (
            <div className="space-y-4">
              {institutes.map((institute) => (
                <div
                  key={institute._id}
                  className="flex flex-col gap-4 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{institute.instituteName}</p>
                      {institute.isVerified ? (
                        <Badge variant="success">
                          <BadgeCheck className="mr-1 h-3 w-3" />
                          Verified
                        </Badge>
                      ) : (
                        <Badge variant="warning">Pending</Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {institute.city} • {institute.organizationType}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Contact: {institute.contactPerson} • {institute.phone}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-muted-foreground">
                      Joined {formatDate(institute.createdAt)}
                    </span>
                    {!institute.isVerified && (
                      <Button
                        size="sm"
                        onClick={() => handleVerify(institute._id)}
                        disabled={isPending}
                      >
                        <BadgeCheck className="mr-2 h-4 w-4" />
                        Verify
                      </Button>
                    )}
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
