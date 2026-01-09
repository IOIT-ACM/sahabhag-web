import { requireAdmin } from '@/lib/auth/utils'
import { getAnalytics } from '@/app/actions/admin'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import {
  Users,
  Building2,
  TrendingUp,
  Activity,
  MapPin,
  UserCheck,
} from 'lucide-react'

export default async function AdminAnalyticsPage() {
  await requireAdmin()
  const result = await getAnalytics()

  const stats = result.success && result.data ? result.data : {
    totalVolunteers: 0,
    activeVolunteers: 0,
    totalInstitutes: 0,
    verifiedInstitutes: 0,
    totalUsers: 0,
    citiesCount: 0,
  }

  const volunteerActiveRate = stats.totalVolunteers > 0
    ? Math.round((stats.activeVolunteers / stats.totalVolunteers) * 100)
    : 0

  const instituteVerifyRate = stats.totalInstitutes > 0
    ? Math.round((stats.verifiedInstitutes / stats.totalInstitutes) * 100)
    : 0

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
        <p className="text-muted-foreground">Platform statistics and insights</p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUsers}</div>
            <p className="text-xs text-muted-foreground">
              All registered users on the platform
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Volunteers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalVolunteers}</div>
            <p className="text-xs text-muted-foreground">
              {stats.activeVolunteers} currently active
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Institutes</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalInstitutes}</div>
            <p className="text-xs text-muted-foreground">
              {stats.verifiedInstitutes} verified
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cities Covered</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.citiesCount}</div>
            <p className="text-xs text-muted-foreground">
              Active cities with volunteers
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserCheck className="h-5 w-5" />
              Volunteer Engagement
            </CardTitle>
            <CardDescription>Active vs total volunteers</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Active Rate</span>
                <span className="font-medium">{volunteerActiveRate}%</span>
              </div>
              <Progress value={volunteerActiveRate} />
            </div>
            <div className="grid grid-cols-2 gap-4 pt-4">
              <div className="rounded-lg bg-green-500/10 p-4 text-center">
                <p className="text-2xl font-bold text-green-600">{stats.activeVolunteers}</p>
                <p className="text-sm text-muted-foreground">Active</p>
              </div>
              <div className="rounded-lg bg-gray-500/10 p-4 text-center">
                <p className="text-2xl font-bold text-gray-600">
                  {stats.totalVolunteers - stats.activeVolunteers}
                </p>
                <p className="text-sm text-muted-foreground">Inactive</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Institute Verification
            </CardTitle>
            <CardDescription>Verified vs pending institutes</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Verification Rate</span>
                <span className="font-medium">{instituteVerifyRate}%</span>
              </div>
              <Progress value={instituteVerifyRate} />
            </div>
            <div className="grid grid-cols-2 gap-4 pt-4">
              <div className="rounded-lg bg-blue-500/10 p-4 text-center">
                <p className="text-2xl font-bold text-blue-600">{stats.verifiedInstitutes}</p>
                <p className="text-sm text-muted-foreground">Verified</p>
              </div>
              <div className="rounded-lg bg-yellow-500/10 p-4 text-center">
                <p className="text-2xl font-bold text-yellow-600">
                  {stats.totalInstitutes - stats.verifiedInstitutes}
                </p>
                <p className="text-sm text-muted-foreground">Pending</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Platform Growth
            </CardTitle>
            <CardDescription>Overall platform statistics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-lg border p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <Users className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Volunteer to Institute Ratio</p>
                    <p className="text-xl font-bold">
                      {stats.totalInstitutes > 0
                        ? (stats.totalVolunteers / stats.totalInstitutes).toFixed(1)
                        : 0}
                      :1
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <MapPin className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Volunteers per City</p>
                    <p className="text-xl font-bold">
                      {stats.citiesCount > 0
                        ? (stats.totalVolunteers / stats.citiesCount).toFixed(1)
                        : 0}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <Activity className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Platform Health</p>
                    <p className="text-xl font-bold text-green-600">Good</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
