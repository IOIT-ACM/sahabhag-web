import { requireVolunteer } from '@/lib/auth/utils'
import { getVolunteerProfile, getAvailableOpportunities } from '@/app/actions/volunteer'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/utils'
import { 
  User, 
  Phone, 
  MapPin, 
  Calendar,
  Edit, 
  CheckCircle2,
  XCircle,
  Briefcase,
  Building2,
  ArrowRight,
} from 'lucide-react'
import Link from 'next/link'

export default async function VolunteerDashboardPage() {
  const user = await requireVolunteer()
  const [profileResult, opportunitiesResult] = await Promise.all([
    getVolunteerProfile(user.id),
    getAvailableOpportunities({ limit: 3 }),
  ])

  if (!profileResult.success || !profileResult.data) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center space-y-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold">Complete Your Profile</h2>
          <p className="text-muted-foreground">
            You need to complete your volunteer profile to access the dashboard.
          </p>
        </div>
        <Button asChild>
          <Link href="/volunteer/onboarding">Complete Profile</Link>
        </Button>
      </div>
    )
  }

  const profile = profileResult.data
  const opportunities = opportunitiesResult.success ? opportunitiesResult.data?.vacancies ?? [] : []

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Welcome, {profile.fullName}!</h1>
          <p className="text-muted-foreground">Here&apos;s your volunteer dashboard</p>
        </div>
        <Button variant="outline" asChild>
          <Link href="/volunteer/edit">
            <Edit className="mr-2 h-4 w-4" />
            Edit Profile
          </Link>
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Status Card */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Volunteer Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              {profile.isActive ? (
                <>
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                  <span className="font-medium text-green-600">Active</span>
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5 text-red-500" />
                  <span className="font-medium text-red-600">Inactive</span>
                </>
              )}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              {profile.isActive
                ? 'You are visible to institutes looking for volunteers'
                : 'Your profile is hidden from institutes'}
            </p>
          </CardContent>
        </Card>

        {/* Skills Card */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Your Skills</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((skill) => (
                <Badge key={skill} variant="secondary">
                  {skill}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Availability Card */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Availability</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span>{profile.availability}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Profile Details */}
      <Card>
        <CardHeader>
          <CardTitle>Profile Details</CardTitle>
          <CardDescription>Your complete volunteer profile information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <User className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Full Name</p>
                  <p className="font-medium">{profile.fullName}</p>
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
                  <p className="text-sm text-muted-foreground">City</p>
                  <p className="font-medium">{profile.city}</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {profile.bio && (
                <div>
                  <p className="text-sm text-muted-foreground">Bio</p>
                  <p className="mt-1">{profile.bio}</p>
                </div>
              )}

              <div className="border-t my-4" />

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Member Since</p>
                  <p className="font-medium">{formatDate(profile.createdAt)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Last Updated</p>
                  <p className="font-medium">{formatDate(profile.updatedAt)}</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Available Opportunities Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5" />
                Available Opportunities
              </CardTitle>
              <CardDescription>Browse volunteer opportunities matching your skills</CardDescription>
            </div>
            <Button variant="outline" asChild size="sm">
              <Link href="/volunteer/opportunities">
                View All
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {opportunities.length === 0 ? (
            <div className="text-center py-8">
              <Briefcase className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No opportunities available at the moment</p>
              <p className="text-sm text-muted-foreground mt-1">Check back later for new postings</p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-3">
              {opportunities.map((opp) => (
                <Card key={opp._id} className="bg-muted/50">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base line-clamp-1">{opp.title}</CardTitle>
                    <CardDescription className="flex items-center gap-1 text-xs">
                      <Building2 className="h-3 w-3" />
                      {opp.instituteName}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="h-3 w-3" />
                      {opp.instituteCity}
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {opp.requiredSkills.slice(0, 2).map((skill) => (
                        <Badge key={skill} variant="secondary" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                      {opp.requiredSkills.length > 2 && (
                        <Badge variant="outline" className="text-xs">
                          +{opp.requiredSkills.length - 2}
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
