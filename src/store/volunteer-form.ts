import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { VolunteerFormData } from '@/lib/validations/volunteer'

interface VolunteerFormState {
  currentStep: number
  formData: Partial<VolunteerFormData>
  setCurrentStep: (step: number) => void
  updateFormData: (data: Partial<VolunteerFormData>) => void
  resetForm: () => void
  nextStep: () => void
  prevStep: () => void
}

const TOTAL_STEPS = 4

export const useVolunteerFormStore = create<VolunteerFormState>()(
  persist(
    (set) => ({
      currentStep: 1,
      formData: {},
      setCurrentStep: (step) => set({ currentStep: step }),
      updateFormData: (data) =>
        set((state) => ({
          formData: { ...state.formData, ...data },
        })),
      resetForm: () => set({ currentStep: 1, formData: {} }),
      nextStep: () =>
        set((state) => ({
          currentStep: Math.min(state.currentStep + 1, TOTAL_STEPS),
        })),
      prevStep: () =>
        set((state) => ({
          currentStep: Math.max(state.currentStep - 1, 1),
        })),
    }),
    {
      name: 'volunteer-form-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
)
