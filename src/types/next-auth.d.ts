import type { UserRole } from './database'

declare module 'next-auth' {
  interface User {
    id: string
    email: string
    role: UserRole
  }

  interface Session {
    user: User
  }
}

declare module '@auth/core/jwt' {
  interface JWT {
    id: string
    role: UserRole
  }
}
