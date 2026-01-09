'use client'

import { useState, useEffect, useTransition, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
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
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Spinner } from '@/components/shared/spinner'
import { toast } from 'sonner'
import { createMatch } from '@/app/actions/match'
import { ArrowLeft, CheckCircle2, User, Building2, Briefcase } from 'lucide-react'
import Link from 'next/link'

interface Vacancy {
  _id: string
  title: string
  instituteName: string
  requiredSkills: string[]
}

interface Volunteer {
  _id: string
  fullName: string
  city: string
  skills: string[]
  availability: string
}

function NewMatchForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const preselectedVacancyId = searchParams.get('vacancyId')

  const [isPending, startTransition] = useTransition()
  const [isLoading, setIsLoading] = useState(true)

  const [vacancies, setVacancies] = useState<Vacancy[]>([])
  const [volunteers, setVolunteers] = useState<Volunteer[]>([])
  const [filteredVolunteers, setFilteredVolunteers] = useState<Volunteer[]>([])

  const [selectedVacancy, setSelectedVacancy] = useState<string>(preselectedVacancyId || '')
  const [selectedVolunteer, setSelectedVolunteer] = useState<string>('')
  const [notes, setNotes] = useState('')

  // Fetch open vacancies
  useEffect(() => {
    const fetchVacancies = async () => {
      try {
        const response = await fetch('/api/admin/vacancies?status=OPEN&limit=100')
        const result = await response.json()
        if (result.success) {
          setVacancies(
            result.data.vacancies.map((v: Record<string, unknown>) => ({
              _id: v._id,
              title: v.title,
              instituteName: v.instituteName,
              requiredSkills: v.requiredSkills,
            }))
          )
        }
      } catch (error) {
        console.error('Failed to fetch vacancies:', error)
      }
    }
    fetchVacancies()
  }, [])

  // Fetch available volunteers
  useEffect(() => {
    const fetchVolunteers = async () => {
      try {
        const response = await fetch('/api/admin/volunteers?status=AVAILABLE&limit=100')
        const result = await response.json()
        if (result.success) {
          setVolunteers(
            result.data.volunteers.map((v: Record<string, unknown>) => ({
              _id: v._id,
              fullName: v.fullName,
              city: v.city,
              skills: v.skills,
              availability: v.availability,
            }))
          )
        }
      } catch (error) {
        console.error('Failed to fetch volunteers:', error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchVolunteers()
  }, [])

  // Filter volunteers based on selected vacancy's required skills
  useEffect(() => {
    if (selectedVacancy) {
      const vacancy = vacancies.find((v) => v._id === selectedVacancy)
      if (vacancy) {
        const matching = volunteers.filter((v) =>
          v.skills.some((skill) => vacancy.requiredSkills.includes(skill))
        )
        setFilteredVolunteers(matching.length > 0 ? matching : volunteers)
      }
    } else {
      setFilteredVolunteers(volunteers)
    }
  }, [selectedVacancy, vacancies, volunteers])

  const handleSubmit = async () => {
    if (!selectedVacancy || !selectedVolunteer) {
      toast.error('Please select both a vacancy and a volunteer')
      return
    }

    startTransition(async () => {
      const result = await createMatch(selectedVacancy, selectedVolunteer, notes || undefined)

      if (result.success) {
        toast.success('Volunteer assigned successfully!')
        router.push('/admin/matches')
      } else {
        toast.error(result.error || 'Failed to create match')
      }
    })
  }

  const selectedVacancyData = vacancies.find((v) => v._id === selectedVacancy)
  const selectedVolunteerData = volunteers.find((v) => v._id === selectedVolunteer)

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner size="lg" />
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/admin/matches">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Assign Volunteer</h1>
          <p className="text-muted-foreground mt-1">
            Connect a volunteer with a vacancy in 3 clicks
          </p>
        </div>
      </div>

      {/* Step 1: Select Vacancy */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Briefcase className="h-5 w-5" />
            Step 1: Select Vacancy
          </CardTitle>
          <CardDescription>Choose an open vacancy that needs a volunteer</CardDescription>
        </CardHeader>
        <CardContent>
          {vacancies.length === 0 ? (
            <p className="text-muted-foreground">No open vacancies available</p>
          ) : (
            <Select value={selectedVacancy} onValueChange={setSelectedVacancy}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a vacancy..." />
              </SelectTrigger>
              <SelectContent>
                {vacancies.map((vacancy) => (
                  <SelectItem key={vacancy._id} value={vacancy._id}>
                    {vacancy.title} - {vacancy.instituteName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {selectedVacancyData && (
            <div className="mt-4 p-4 bg-muted rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Building2 className="h-4 w-4" />
                <span className="font-medium">{selectedVacancyData.instituteName}</span>
              </div>
              <div className="flex flex-wrap gap-1">
                <span className="text-sm text-muted-foreground mr-2">Required skills:</span>
                {selectedVacancyData.requiredSkills.map((skill) => (
                  <Badge key={skill} variant="outline" className="text-xs">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Step 2: Select Volunteer */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Step 2: Select Volunteer
          </CardTitle>
          <CardDescription>
            {selectedVacancy
              ? 'Showing volunteers with matching skills first'
              : 'Select a vacancy first to see matching volunteers'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredVolunteers.length === 0 ? (
            <p className="text-muted-foreground">No available volunteers found</p>
          ) : (
            <Select
              value={selectedVolunteer}
              onValueChange={setSelectedVolunteer}
              disabled={!selectedVacancy}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a volunteer..." />
              </SelectTrigger>
              <SelectContent>
                {filteredVolunteers.map((volunteer) => (
                  <SelectItem key={volunteer._id} value={volunteer._id}>
                    {volunteer.fullName} - {volunteer.city} ({volunteer.availability})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {selectedVolunteerData && (
            <div className="mt-4 p-4 bg-muted rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <User className="h-4 w-4" />
                <span className="font-medium">{selectedVolunteerData.fullName}</span>
                <Badge variant="secondary">{selectedVolunteerData.availability}</Badge>
              </div>
              <div className="flex flex-wrap gap-1">
                <span className="text-sm text-muted-foreground mr-2">Skills:</span>
                {selectedVolunteerData.skills.map((skill) => {
                  const isMatch = selectedVacancyData?.requiredSkills.includes(skill)
                  return (
                    <Badge
                      key={skill}
                      variant={isMatch ? 'default' : 'outline'}
                      className="text-xs"
                    >
                      {skill}
                      {isMatch && <CheckCircle2 className="ml-1 h-3 w-3" />}
                    </Badge>
                  )
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Step 3: Notes & Confirm */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5" />
            Step 3: Confirm Assignment
          </CardTitle>
          <CardDescription>Add optional notes and confirm the match</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="notes">Notes (optional)</Label>
            <Textarea
              id="notes"
              placeholder="Any additional notes about this assignment..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <Button
            onClick={handleSubmit}
            disabled={!selectedVacancy || !selectedVolunteer || isPending}
            className="w-full"
            size="lg"
          >
            {isPending ? (
              <>
                <Spinner size="sm" className="mr-2" />
                Assigning...
              </>
            ) : (
              'Confirm Assignment'
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

export default function NewMatchPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-12">
          <Spinner size="lg" />
        </div>
      }
    >
      <NewMatchForm />
    </Suspense>
  )
}
