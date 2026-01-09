import NextAuth from 'next-auth'
import { NextResponse } from 'next/server'
import type { NextAuthConfig } from 'next-auth'
import type { UserRole } from '@/types/database'

// Edge-compatible auth config (no Node.js modules like bcrypt)
const authConfig = {
  session: { strategy: 'jwt' },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  providers: [],
  callbacks: {
    jwt: async ({ token, user }) => {
      if (user) {
        token.id = user.id
        token.role = user.role as UserRole
      }
      return token
    },
    session: async ({ session, token }) => {
      if (session.user) {
        session.user.id = token.id as string
        session.user.role = token.role as UserRole
      }
      return session
    },
  },
} satisfies NextAuthConfig

const { auth } = NextAuth(authConfig)

export const proxy = auth((req) => {
  const { pathname } = req.nextUrl
  const user = req.auth?.user

  // Public routes that don't require authentication
  const publicRoutes = ['/', '/login', '/register', '/about', '/contact', '/how-it-works', '/privacy', '/terms', '/forgot-password']
  const isPublicRoute = publicRoutes.some(
    (route) => pathname === route || pathname.startsWith('/api/auth')
  )

  // Auth routes (login, register)
  const isAuthRoute = pathname === '/login' || pathname === '/register'

  // Protected route patterns
  const isAdminRoute = pathname.startsWith('/admin')
  const isVolunteerRoute = pathname.startsWith('/volunteer')
  const isInstituteRoute = pathname.startsWith('/institute')

  // Redirect logged-in users away from auth pages to their dashboard
  if (isAuthRoute && user) {
    const redirectMap = {
      ADMIN: '/admin',
      VOLUNTEER: '/volunteer/dashboard',
      INSTITUTE: '/institute/dashboard',
    } as const
    return NextResponse.redirect(new URL(redirectMap[user.role], req.url))
  }

  // Allow public routes
  if (isPublicRoute) {
    return NextResponse.next()
  }

  // Redirect non-logged-in users to login for protected routes
  if (!user) {
    const loginUrl = new URL('/login', req.url)
    loginUrl.searchParams.set('callbackUrl', pathname)
    return NextResponse.redirect(loginUrl)
  }

  // Role-based access control
  if (isAdminRoute && user.role !== 'ADMIN') {
    return NextResponse.redirect(new URL('/unauthorized', req.url))
  }

  if (isVolunteerRoute && user.role !== 'VOLUNTEER') {
    return NextResponse.redirect(new URL('/unauthorized', req.url))
  }

  if (isInstituteRoute && user.role !== 'INSTITUTE') {
    return NextResponse.redirect(new URL('/unauthorized', req.url))
  }

  return NextResponse.next()
})

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes except auth)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
