import { auth } from '@/lib/auth/config'
import { redirect } from 'next/navigation'
import { SettingsClient } from './settings-client'

export default async function SettingsPage() {
  const session = await auth()

  if (!session?.user) {
    redirect('/login')
  }

  const getDashboardLink = () => {
    switch (session.user.role) {
      case 'ADMIN':
        return '/admin'
      case 'VOLUNTEER':
        return '/volunteer/dashboard'
      case 'INSTITUTE':
        return '/institute/dashboard'
      default:
        return '/'
    }
  }

  return (
    <SettingsClient 
      user={{
        email: session.user.email || '',
        role: session.user.role || 'VOLUNTEER',
      }}
      dashboardLink={getDashboardLink()}
    />
  )
}
