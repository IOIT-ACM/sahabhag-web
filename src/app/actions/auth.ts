'use server'

import { hash } from 'bcryptjs'
import { getUsersCollection } from '@/lib/db/collections'
import { registerSchema, type RegisterInput, type LoginInput } from '@/lib/validations/auth'
import { signIn } from '@/lib/auth/config'
import { AuthError } from 'next-auth'

export interface ActionResponse<T = undefined> {
  success: boolean
  error?: string
  errors?: Record<string, string[] | undefined>
  data?: T
}

export async function registerUser(data: RegisterInput): Promise<ActionResponse<{ userId: string }>> {
  try {
    const validated = registerSchema.safeParse(data)

    if (!validated.success) {
      return {
        success: false,
        error: 'Invalid form data',
        errors: validated.error.flatten().fieldErrors,
      }
    }

    const { email, password, role } = validated.data

    const users = await getUsersCollection()

    // Check if user exists
    const existingUser = await users.findOne({ email })
    if (existingUser) {
      return { success: false, error: 'Email already registered' }
    }

    // Hash password
    const hashedPassword = await hash(password, 12)

    // Create user
    const result = await users.insertOne({
      email,
      password: hashedPassword,
      role,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as Parameters<typeof users.insertOne>[0])

    if (!result.insertedId) {
      return { success: false, error: 'Failed to create user' }
    }

    return { success: true, data: { userId: result.insertedId.toString() } }
  } catch (error) {
    console.error('Registration error:', error)
    return { success: false, error: 'Registration failed' }
  }
}

export async function loginUser(data: LoginInput): Promise<ActionResponse> {
  try {
    await signIn('credentials', {
      email: data.email,
      password: data.password,
      redirect: false,
    })
    return { success: true }
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case 'CredentialsSignin':
          return { success: false, error: 'Invalid email or password' }
        default:
          return { success: false, error: 'Authentication failed' }
      }
    }
    throw error
  }
}
