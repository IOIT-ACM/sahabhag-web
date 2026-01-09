import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { InstituteRegistrationInput } from '@/lib/validations/institute'

interface InstituteFormState {
  formData: Partial<InstituteRegistrationInput>
  updateFormData: (data: Partial<InstituteRegistrationInput>) => void
  resetForm: () => void
}

export const useInstituteFormStore = create<InstituteFormState>()(
  persist(
    (set) => ({
      formData: {},
      updateFormData: (data) =>
        set((state) => ({
          formData: { ...state.formData, ...data },
        })),
      resetForm: () => set({ formData: {} }),
    }),
    {
      name: 'institute-form-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
)
