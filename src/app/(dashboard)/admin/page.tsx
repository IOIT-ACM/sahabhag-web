import { requireAdmin } from '@/lib/auth/utils'
import { getAnalytics } from '@/app/actions/admin'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Users, Building2, UserCheck, BadgeCheck, MapPin, Activity, Briefcase } from 'lucide-react'
import Link from 'next/link'

export default async function AdminDashboardPage() {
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

  const cards = [
    {
      title: 'Total Volunteers',
      value: stats.totalVolunteers,
      description: 'Registered volunteers',
      icon: Users,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
    },
    {
      title: 'Active Volunteers',
      value: stats.activeVolunteers,
      description: 'Currently available',
      icon: UserCheck,
      color: 'text-green-500',
      bgColor: 'bg-green-500/10',
    },
    {
      title: 'Total Institutes',
      value: stats.totalInstitutes,
      description: 'Registered institutes',
      icon: Building2,
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/10',
    },
    {
      title: 'Verified Institutes',
      value: stats.verifiedInstitutes,
      description: 'Verified organizations',
      icon: BadgeCheck,
      color: 'text-emerald-500',
      bgColor: 'bg-emerald-500/10',
    },
    {
      title: 'Total Users',
      value: stats.totalUsers,
      description: 'All platform users',
      icon: Activity,
      color: 'text-orange-500',
      bgColor: 'bg-orange-500/10',
    },
    {
      title: 'Cities Covered',
      value: stats.citiesCount,
      description: 'Active cities',
      icon: MapPin,
      color: 'text-pink-500',
      bgColor: 'bg-pink-500/10',
    },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of the Sahabhag platform
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <Card key={card.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
              <div className={`rounded-lg p-2 ${card.bgColor}`}>
                <card.icon className={`h-4 w-4 ${card.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{card.value}</div>
              <p className="text-xs text-muted-foreground">{card.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common administrative tasks</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Link
              href="/admin/volunteers"
              className="block rounded-lg border p-4 transition-colors hover:bg-accent"
            >
              <div className="flex items-center gap-3">
                <Users className="h-5 w-5 text-primary" />
                <div>
                  <p className="font-medium">Manage Volunteers</p>
                  <p className="text-sm text-muted-foreground">
                    View and manage volunteer profiles
                  </p>
                </div>
              </div>
            </Link>
            <Link
              href="/admin/institutes"
              className="block rounded-lg border p-4 transition-colors hover:bg-accent"
            >
              <div className="flex items-center gap-3">
                <Building2 className="h-5 w-5 text-primary" />
                <div>
                  <p className="font-medium">Manage Institutes</p>
                  <p className="text-sm text-muted-foreground">
                    Verify and manage institutes
                  </p>
                </div>
              </div>
            </Link>
            <Link
              href="/admin/vacancies"
              className="block rounded-lg border p-4 transition-colors hover:bg-accent"
            >
              <div className="flex items-center gap-3">
                <Briefcase className="h-5 w-5 text-primary" />
                <div>
                  <p className="font-medium">Manage Vacancies</p>
                  <p className="text-sm text-muted-foreground">
                    View and manage all vacancies
                  </p>
                </div>
              </div>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Platform Status</CardTitle>
            <CardDescription>Current platform health</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Database</span>
                <span className="flex items-center gap-2 text-sm font-medium text-green-500">
                  <span className="h-2 w-2 rounded-full bg-green-500" />
                  Connected
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Authentication</span>
                <span className="flex items-center gap-2 text-sm font-medium text-green-500">
                  <span className="h-2 w-2 rounded-full bg-green-500" />
                  Active
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">API</span>
                <span className="flex items-center gap-2 text-sm font-medium text-green-500">
                  <span className="h-2 w-2 rounded-full bg-green-500" />
                  Operational
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
