import { z } from 'zod'

export const INDIAN_CITIES = [
  'Mumbai',
  'Delhi',
  'Bangalore',
  'Pune',
  'Chennai',
  'Hyderabad',
  'Ahmedabad',
  'Kolkata',
  'Surat',
  'Jaipur',
  'Lucknow',
  'Kanpur',
  'Nagpur',
  'Indore',
  'Thane',
  'Bhopal',
  'Visakhapatnam',
  'Pimpri-Chinchwad',
  'Patna',
  'Vadodara',
] as const

export const SKILLS = [
  'Spoken English',
  'Mathematics',
  'Computer/IT',
  'Science',
  'Physics',
  'Chemistry',
  'Biology',
  'Arts',
  'Music',
  'Sports',
  'Life Skills',
  'Career Counseling',
] as const

export const AVAILABILITY_OPTIONS = [
  'Weekday Mornings',
  'Weekday Afternoons',
  'Weekday Evenings',
  'Weekend Mornings',
  'Weekend Afternoons',
  'Weekend Evenings',
  'Flexible',
] as const

// Step 1: Personal Information
export const volunteerStep1Schema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters').max(100),
  phone: z
    .string()
    .regex(/^\+?[1-9]\d{9,14}$/, 'Invalid phone number (use format: +919876543210)'),
  city: z.enum(INDIAN_CITIES, {
    errorMap: () => ({ message: 'Please select a valid city' }),
  }),
})

// Step 2: Skills
export const volunteerStep2Schema = z.object({
  skills: z
    .array(z.string())
    .min(1, 'Select at least one skill')
    .max(10, 'Maximum 10 skills allowed'),
  otherSkill: z.string().max(50).optional(),
})

// Step 3: Availability & Bio
export const volunteerStep3Schema = z.object({
  availability: z.string().min(1, 'Please specify your availability'),
  bio: z.string().max(500, 'Bio must be less than 500 characters').optional(),
})

// Complete volunteer form schema
export const volunteerCompleteSchema = volunteerStep1Schema
  .merge(volunteerStep2Schema)
  .merge(volunteerStep3Schema)

export type VolunteerStep1Input = z.infer<typeof volunteerStep1Schema>
export type VolunteerStep2Input = z.infer<typeof volunteerStep2Schema>
export type VolunteerStep3Input = z.infer<typeof volunteerStep3Schema>
export type VolunteerFormData = z.infer<typeof volunteerCompleteSchema>
