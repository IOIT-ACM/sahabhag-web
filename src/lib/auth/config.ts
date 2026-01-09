import NextAuth from 'next-auth'
import { MongoDBAdapter } from '@auth/mongodb-adapter'
import Credentials from 'next-auth/providers/credentials'
import { compare } from 'bcryptjs'
import type { Adapter } from 'next-auth/adapters'
import type { NextAuthConfig } from 'next-auth'
import { clientPromise } from '@/lib/db/mongodb'
import { getUsersCollection } from '@/lib/db/collections'
import { loginSchema } from '@/lib/validations/auth'
import type { UserRole } from '@/types/database'

// Base config for middleware (edge-compatible, no Node.js modules)
export const authConfig = {
  session: { strategy: 'jwt' },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  providers: [], // Providers added in full config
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
    authorized: ({ auth, request: { nextUrl } }) => {
      const isLoggedIn = !!auth?.user
      const isPublicRoute = ['/', '/login', '/register'].includes(nextUrl.pathname) ||
        nextUrl.pathname.startsWith('/api/auth')
      
      if (isPublicRoute) return true
      return isLoggedIn
    },
  },
} satisfies NextAuthConfig

// Full config with providers (for API routes, not edge runtime)
export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  adapter: MongoDBAdapter(clientPromise, {
    databaseName: process.env.MONGODB_DB_NAME ?? 'sahabhag',
  }) as Adapter,
  providers: [
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      authorize: async (credentials) => {
        const validated = loginSchema.safeParse(credentials)

        if (!validated.success) {
          return null
        }

        const { email, password } = validated.data

        const users = await getUsersCollection()
        const user = await users.findOne({ email })

        if (!user?.password) {
          return null
        }

        const isValid = await compare(password, user.password)

        if (!isValid) {
          return null
        }

        return {
          id: user._id.toString(),
          email: user.email,
          role: user.role,
        }
      },
    }),
  ],
})
