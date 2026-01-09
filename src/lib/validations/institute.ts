import { z } from 'zod'
import { INDIAN_CITIES, SKILLS } from './volunteer'

export const ORGANIZATION_TYPES = ['NGO', 'School', 'Skill Center'] as const

// Institute registration schema
export const instituteRegistrationSchema = z.object({
  instituteName: z.string().min(2, 'Name must be at least 2 characters').max(200),
  contactPerson: z.string().min(2, 'Contact person name required').max(100),
  phone: z.string().regex(/^\+?[1-9]\d{9,14}$/, 'Invalid phone number'),
  address: z.string().min(10, 'Please provide complete address').max(500),
  city: z.enum(INDIAN_CITIES, {
    errorMap: () => ({ message: 'Please select a valid city' }),
  }),
  organizationType: z.enum(ORGANIZATION_TYPES, {
    errorMap: () => ({ message: 'Please select organization type' }),
  }),
})

// Vacancy schema
export const vacancySchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(200),
  description: z.string().min(20, 'Description must be at least 20 characters').max(2000),
  requiredSkills: z.array(z.string()).min(1, 'Select at least one required skill'),
  duration: z.string().max(100).optional(),
  status: z.enum(['OPEN', 'CLOSED', 'FILLED']).default('OPEN'),
})

// Re-export for convenience
export { INDIAN_CITIES, SKILLS }

export type InstituteRegistrationInput = z.infer<typeof instituteRegistrationSchema>
export type VacancyInput = z.infer<typeof vacancySchema>
