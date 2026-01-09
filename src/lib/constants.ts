export const APP_NAME = 'Sahabhag'
export const APP_DESCRIPTION = 'Volunteer-Education Matching Platform'

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  ROLE_SELECTION: '/role-selection',
  UNAUTHORIZED: '/unauthorized',
  
  // Admin routes
  ADMIN: '/admin',
  ADMIN_VOLUNTEERS: '/admin/volunteers',
  ADMIN_INSTITUTES: '/admin/institutes',
  ADMIN_ANALYTICS: '/admin/analytics',
  
  // Volunteer routes
  VOLUNTEER_DASHBOARD: '/volunteer/dashboard',
  VOLUNTEER_PROFILE: '/volunteer/profile',
  VOLUNTEER_ONBOARDING: '/volunteer/onboarding',
  
  // Institute routes
  INSTITUTE_DASHBOARD: '/institute/dashboard',
  INSTITUTE_VACANCIES: '/institute/vacancies',
  INSTITUTE_ONBOARDING: '/institute/onboarding',
} as const

export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [10, 20, 50, 100],
} as const
