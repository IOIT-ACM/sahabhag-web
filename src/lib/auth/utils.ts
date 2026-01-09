import { auth } from './config'
import { redirect } from 'next/navigation'
import type { UserRole } from '@/types/database'

export async function getSession() {
  return await auth()
}

export async function getCurrentUser() {
  const session = await getSession()
  return session?.user
}

export async function requireAuth() {
  const user = await getCurrentUser()
  if (!user) {
    redirect('/login')
  }
  return user
}

export async function requireRole(allowedRoles: UserRole[]) {
  const user = await requireAuth()
  if (!allowedRoles.includes(user.role)) {
    redirect('/unauthorized')
  }
  return user
}

export async function requireAdmin() {
  return requireRole(['ADMIN'])
}

export async function requireVolunteer() {
  return requireRole(['VOLUNTEER'])
}

export async function requireInstitute() {
  return requireRole(['INSTITUTE'])
}

export function getRoleRedirectPath(role: UserRole): string {
  const redirectMap: Record<UserRole, string> = {
    ADMIN: '/admin',
    VOLUNTEER: '/volunteer/dashboard',
    INSTITUTE: '/institute/dashboard',
  }
  return redirectMap[role]
}
