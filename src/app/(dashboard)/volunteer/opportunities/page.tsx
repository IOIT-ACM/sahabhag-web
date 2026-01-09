'use client'

import { useState, useEffect, useTransition } from 'react'
import { toast } from 'sonner'
import { getAvailableOpportunities } from '@/app/actions/volunteer'
import { applyToVacancy, hasAppliedToVacancy } from '@/app/actions/application'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import {
  Briefcase,
  Building2,
  MapPin,
  Clock,
  Search,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Eye,
  Send,
  CheckCircle2,
  Loader2,
} from 'lucide-react'
import { INDIAN_CITIES, SKILLS } from '@/lib/validations/volunteer'
import type { SerializedVacancyWithInstitute } from '@/types/database'
import { formatDate } from '@/lib/utils'

export default function VolunteerOpportunitiesPage() {
  const [opportunities, setOpportunities] = useState<SerializedVacancyWithInstitute[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [skill, setSkill] = useState<string>('')
  const [city, setCity] = useState<string>('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [selectedOpportunity, setSelectedOpportunity] = useState<SerializedVacancyWithInstitute | null>(null)
  const [applicationMessage, setApplicationMessage] = useState('')
  const [applicationStatus, setApplicationStatus] = useState<{ hasApplied: boolean; status?: string } | null>(null)
  const [isPending, startTransition] = useTransition()
  const limit = 9

  useEffect(() => {
    const fetchOpportunities = async () => {
      try {
        setIsLoading(true)
        const result = await getAvailableOpportunities({
          skill: skill || undefined,
          city: city || undefined,
          page,
          limit,
        })

        if (result.success && result.data) {
          setOpportunities(result.data.vacancies)
          setTotal(result.data.total)
        } else {
          toast.error(result.error || 'Failed to load opportunities')
        }
      } catch {
        toast.error('Failed to load opportunities')
      } finally {
        setIsLoading(false)
      }
    }

    fetchOpportunities()
  }, [skill, city, page, limit])

  // Check application status when opportunity is selected
  useEffect(() => {
    if (selectedOpportunity) {
      setApplicationStatus(null)
      setApplicationMessage('')
      hasAppliedToVacancy(selectedOpportunity._id).then((result) => {
        if (result.success && result.data) {
          setApplicationStatus(result.data)
        }
      })
    }
  }, [selectedOpportunity])

  const handleApply = () => {
    if (!selectedOpportunity) return

    startTransition(async () => {
      const result = await applyToVacancy(selectedOpportunity._id, applicationMessage)
      if (result.success) {
        toast.success('Application submitted successfully!')
        setApplicationStatus({ hasApplied: true, status: 'PENDING' })
        setApplicationMessage('')
      } else {
        toast.error(result.error || 'Failed to submit application')
      }
    })
  }

  const handleSkillChange = (value: string) => {
    setSkill(value === 'all' ? '' : value)
    setPage(1)
  }

  const handleCityChange = (value: string) => {
    setCity(value === 'all' ? '' : value)
    setPage(1)
  }

  const clearFilters = () => {
    setSkill('')
    setCity('')
    setPage(1)
  }

  const totalPages = Math.ceil(total / limit)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Available Opportunities</h1>
        <p className="text-muted-foreground">
          Browse and find volunteer opportunities that match your skills
        </p>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Search className="h-5 w-5" />
            Filter Opportunities
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <Select value={skill || 'all'} onValueChange={handleSkillChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter by skill" />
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
            </div>
            <div className="flex-1 min-w-[200px]">
              <Select value={city || 'all'} onValueChange={handleCityChange}>
                <SelectTrigger>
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
            <Button variant="outline" onClick={clearFilters}>
              Clear Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Results Summary */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {total} {total === 1 ? 'opportunity' : 'opportunities'} found
        </p>
      </div>

      {/* Opportunities Grid */}
      {isLoading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent className="space-y-3">
                <Skeleton className="h-16" />
                <Skeleton className="h-4 w-1/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : opportunities.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Briefcase className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold">No opportunities found</h3>
            <p className="text-muted-foreground text-center mt-1">
              {skill || city
                ? 'Try adjusting your filters to see more opportunities.'
                : 'Check back later for new volunteer opportunities.'}
            </p>
            {(skill || city) && (
              <Button variant="outline" className="mt-4" onClick={clearFilters}>
                Clear Filters
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {opportunities.map((opportunity) => (
            <Card 
              key={opportunity._id} 
              className="flex flex-col cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => setSelectedOpportunity(opportunity)}
            >
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <CardTitle className="text-lg line-clamp-2">
                      {opportunity.title}
                    </CardTitle>
                    <CardDescription className="flex items-center gap-1">
                      <Building2 className="h-3 w-3" />
                      {opportunity.instituteName}
                    </CardDescription>
                  </div>
                  <Badge variant="secondary" className="shrink-0">
                    {opportunity.organizationType}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="flex-1 space-y-4">
                <p className="text-sm text-muted-foreground line-clamp-3">
                  {opportunity.description}
                </p>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span>{opportunity.instituteCity}</span>
                  </div>
                  {opportunity.duration && (
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span>{opportunity.duration}</span>
                    </div>
                  )}
                </div>

                <div>
                  <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
                    <GraduationCap className="h-3 w-3" />
                    Required Skills
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {opportunity.requiredSkills.map((s) => (
                      <Badge key={s} variant="outline" className="text-xs">
                        {s}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t">
                  <p className="text-xs text-muted-foreground">
                    Posted {formatDate(opportunity.createdAt)}
                  </p>
                </div>
              </CardContent>
              <CardFooter className="pt-0">
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={(e) => {
                    e.stopPropagation()
                    setSelectedOpportunity(opportunity)
                  }}
                >
                  <Eye className="mr-2 h-4 w-4" />
                  View Details
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {/* Opportunity Details Dialog */}
      <Dialog open={!!selectedOpportunity} onOpenChange={(open) => !open && setSelectedOpportunity(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {selectedOpportunity && (
            <>
              <DialogHeader>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <DialogTitle className="text-xl">{selectedOpportunity.title}</DialogTitle>
                    <DialogDescription className="flex items-center gap-2 mt-1">
                      <Building2 className="h-4 w-4" />
                      {selectedOpportunity.instituteName}
                    </DialogDescription>
                  </div>
                  <Badge variant="secondary">{selectedOpportunity.organizationType}</Badge>
                </div>
              </DialogHeader>
              
              <div className="space-y-6 mt-4">
                <div>
                  <h4 className="font-medium mb-2">Description</h4>
                  <p className="text-muted-foreground whitespace-pre-wrap">{selectedOpportunity.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Location</p>
                      <p className="font-medium">{selectedOpportunity.instituteCity}</p>
                    </div>
                  </div>
                  {selectedOpportunity.duration && (
                    <div className="flex items-center gap-2">
                      <Clock className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground">Duration</p>
                        <p className="font-medium">{selectedOpportunity.duration}</p>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <h4 className="font-medium mb-2 flex items-center gap-2">
                    <GraduationCap className="h-4 w-4" />
                    Required Skills
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedOpportunity.requiredSkills.map((s) => (
                      <Badge key={s} variant="secondary">
                        {s}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="text-sm text-muted-foreground border-t pt-4">
                  Posted on {formatDate(selectedOpportunity.createdAt)}
                </div>

                {/* Application Section */}
                {applicationStatus?.hasApplied ? (
                  <div className="bg-muted rounded-lg p-4">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                      <div>
                        <p className="font-medium">
                          {applicationStatus.status === 'ASSIGNED'
                            ? 'You are assigned to this opportunity'
                            : applicationStatus.status === 'ACCEPTED'
                            ? 'Your application was accepted'
                            : applicationStatus.status === 'REJECTED'
                            ? 'Your application was not accepted'
                            : 'Application submitted'}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {applicationStatus.status === 'PENDING'
                            ? 'Waiting for the institute to review your application'
                            : applicationStatus.status === 'ASSIGNED'
                            ? 'Check your history for more details'
                            : ''}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 border-t pt-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Message (Optional)</label>
                      <Textarea
                        placeholder="Tell the institute why you're interested in this opportunity..."
                        value={applicationMessage}
                        onChange={(e) => setApplicationMessage(e.target.value)}
                        rows={3}
                      />
                    </div>
                    <DialogFooter>
                      <Button
                        onClick={handleApply}
                        disabled={isPending}
                        className="w-full sm:w-auto"
                      >
                        {isPending ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Submitting...
                          </>
                        ) : (
                          <>
                            <Send className="mr-2 h-4 w-4" />
                            Apply Now
                          </>
                        )}
                      </Button>
                    </DialogFooter>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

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
    </div>
  )
}
