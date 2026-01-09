import { requireInstitute } from '@/lib/auth/utils'
import { getInstituteProfile, getInstituteVacancies } from '@/app/actions/institute'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/utils'
import {
  Building2,
  Phone,
  MapPin,
  User,
  Edit,
  Plus,
  Briefcase,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'
import Link from 'next/link'

export default async function InstituteDashboardPage() {
  const user = await requireInstitute()
  const profileResult = await getInstituteProfile(user.id)
  const vacanciesResult = await getInstituteVacancies()

  if (!profileResult.success || !profileResult.data) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center space-y-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold">Complete Your Profile</h2>
          <p className="text-muted-foreground">
            You need to complete your institute profile to access the dashboard.
          </p>
        </div>
        <Button asChild>
          <Link href="/institute/onboarding">Complete Profile</Link>
        </Button>
      </div>
    )
  }

  const profile = profileResult.data
  const vacancies = vacanciesResult.success && vacanciesResult.data ? vacanciesResult.data : []
  const openVacancies = vacancies.filter((v) => v.status === 'OPEN')

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{profile.instituteName}</h1>
          <p className="text-muted-foreground">Institute Dashboard</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href="/institute/edit">
              <Edit className="mr-2 h-4 w-4" />
              Edit Profile
            </Link>
          </Button>
          <Button asChild>
            <Link href="/institute/vacancies/new">
              <Plus className="mr-2 h-4 w-4" />
              Post Vacancy
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {/* Verification Status */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Verification Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              {profile.isVerified ? (
                <>
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                  <span className="font-medium text-green-600">Verified</span>
                </>
              ) : (
                <>
                  <AlertCircle className="h-5 w-5 text-yellow-500" />
                  <span className="font-medium text-yellow-600">Pending</span>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Organization Type */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Organization Type</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant="secondary">{profile.organizationType}</Badge>
          </CardContent>
        </Card>

        {/* Total Vacancies */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total Vacancies</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{vacancies.length}</div>
          </CardContent>
        </Card>

        {/* Open Vacancies */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Open Vacancies</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{openVacancies.length}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Profile Details */}
        <Card>
          <CardHeader>
            <CardTitle>Institute Details</CardTitle>
            <CardDescription>Your organization information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <User className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Contact Person</p>
                <p className="font-medium">{profile.contactPerson}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Phone className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Phone</p>
                <p className="font-medium">{profile.phone}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <MapPin className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Location</p>
                <p className="font-medium">{profile.city}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Building2 className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Address</p>
                <p className="font-medium">{profile.address}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Vacancies */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Vacancies</CardTitle>
            <CardDescription>Your latest posted vacancies</CardDescription>
          </CardHeader>
          <CardContent>
            {vacancies.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Briefcase className="h-12 w-12 text-muted-foreground/50" />
                <p className="mt-4 text-sm text-muted-foreground">No vacancies posted yet</p>
                <Button variant="outline" className="mt-4" asChild>
                  <Link href="/institute/vacancies/new">Post Your First Vacancy</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {vacancies.slice(0, 3).map((vacancy) => (
                  <div key={vacancy._id} className="flex items-center justify-between rounded-lg border p-3">
                    <div>
                      <p className="font-medium">{vacancy.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatDate(vacancy.createdAt)}
                      </p>
                    </div>
                    <Badge
                      variant={
                        vacancy.status === 'OPEN'
                          ? 'success'
                          : vacancy.status === 'FILLED'
                            ? 'default'
                            : 'secondary'
                      }
                    >
                      {vacancy.status}
                    </Badge>
                  </div>
                ))}
                {vacancies.length > 3 && (
                  <Button variant="ghost" className="w-full" asChild>
                    <Link href="/institute/vacancies">View All Vacancies</Link>
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
