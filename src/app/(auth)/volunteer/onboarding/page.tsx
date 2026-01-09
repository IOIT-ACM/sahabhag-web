'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { motion, AnimatePresence } from 'framer-motion'
import {
  volunteerStep1Schema,
  volunteerStep2Schema,
  volunteerStep3Schema,
  INDIAN_CITIES,
  SKILLS,
  AVAILABILITY_OPTIONS,
  type VolunteerStep1Input,
  type VolunteerStep2Input,
  type VolunteerStep3Input,
  type VolunteerFormData,
} from '@/lib/validations/volunteer'
import { createVolunteerProfile } from '@/app/actions/volunteer'
import { useVolunteerFormStore } from '@/store/volunteer-form'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { LoadingButton } from '@/components/shared/loading-button'
import { Logo } from '@/components/shared/logo'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'

const TOTAL_STEPS = 4

function Step1Form({
  onNext,
  defaultValues,
}: {
  onNext: (data: VolunteerStep1Input) => void
  defaultValues: Partial<VolunteerStep1Input>
}) {
  const form = useForm<VolunteerStep1Input>({
    resolver: zodResolver(volunteerStep1Schema),
    defaultValues: {
      fullName: defaultValues.fullName ?? '',
      phone: defaultValues.phone ?? '',
      city: defaultValues.city,
    },
  })

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onNext)} className="space-y-4">
        <FormField
          control={form.control}
          name="fullName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Full Name</FormLabel>
              <FormControl>
                <Input placeholder="Enter your full name" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Phone Number</FormLabel>
              <FormControl>
                <Input placeholder="+919876543210" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="city"
          render={({ field }) => (
            <FormItem>
              <FormLabel>City</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select your city" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {INDIAN_CITIES.map((city) => (
                    <SelectItem key={city} value={city}>
                      {city}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end pt-4">
          <Button type="submit">
            Next
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </form>
    </Form>
  )
}

function Step2Form({
  onNext,
  onPrev,
  defaultValues,
}: {
  onNext: (data: VolunteerStep2Input) => void
  onPrev: () => void
  defaultValues: Partial<VolunteerStep2Input>
}) {
  const form = useForm<VolunteerStep2Input>({
    resolver: zodResolver(volunteerStep2Schema),
    defaultValues: {
      skills: defaultValues.skills ?? [],
      otherSkill: defaultValues.otherSkill ?? '',
    },
  })

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onNext)} className="space-y-4">
        <FormField
          control={form.control}
          name="skills"
          render={() => (
            <FormItem>
              <FormLabel>Skills (Select all that apply)</FormLabel>
              <div className="grid grid-cols-2 gap-3">
                {SKILLS.map((skill) => (
                  <FormField
                    key={skill}
                    control={form.control}
                    name="skills"
                    render={({ field }) => (
                      <FormItem className="flex items-center space-x-2 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value?.includes(skill)}
                            onCheckedChange={(checked) => {
                              return checked === true
                                ? field.onChange([...field.value, skill])
                                : field.onChange(field.value?.filter((value) => value !== skill))
                            }}
                          />
                        </FormControl>
                        <FormLabel className="text-sm font-normal">{skill}</FormLabel>
                      </FormItem>
                    )}
                  />
                ))}
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="otherSkill"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Other Skills (Optional)</FormLabel>
              <FormControl>
                <Input placeholder="Any other skill you'd like to mention" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-between pt-4">
          <Button type="button" variant="outline" onClick={onPrev}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          <Button type="submit">
            Next
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </form>
    </Form>
  )
}

function Step3Form({
  onNext,
  onPrev,
  defaultValues,
}: {
  onNext: (data: VolunteerStep3Input) => void
  onPrev: () => void
  defaultValues: Partial<VolunteerStep3Input>
}) {
  const form = useForm<VolunteerStep3Input>({
    resolver: zodResolver(volunteerStep3Schema),
    defaultValues: {
      availability: defaultValues.availability,
      bio: defaultValues.bio ?? '',
    },
  })

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onNext)} className="space-y-4">
        <FormField
          control={form.control}
          name="availability"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Availability</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select your availability" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {AVAILABILITY_OPTIONS.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="bio"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Bio (Optional)</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Tell us a bit about yourself and why you want to volunteer..."
                  className="min-h-[100px]"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-between pt-4">
          <Button type="button" variant="outline" onClick={onPrev}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          <Button type="submit">
            Review
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </form>
    </Form>
  )
}

function ReviewStep({
  formData,
  onPrev,
  onSubmit,
  isLoading,
}: {
  formData: Partial<VolunteerFormData>
  onPrev: () => void
  onSubmit: () => void
  isLoading: boolean
}) {
  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div>
          <h4 className="text-sm font-medium text-muted-foreground">Personal Information</h4>
          <div className="mt-2 space-y-1">
            <p><strong>Name:</strong> {formData.fullName}</p>
            <p><strong>Phone:</strong> {formData.phone}</p>
            <p><strong>City:</strong> {formData.city}</p>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-medium text-muted-foreground">Skills</h4>
          <div className="mt-2 flex flex-wrap gap-2">
            {formData.skills?.map((skill) => (
              <span
                key={skill}
                className="rounded-full bg-primary/10 px-3 py-1 text-sm text-primary"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-sm font-medium text-muted-foreground">Availability</h4>
          <p className="mt-2">{formData.availability}</p>
        </div>

        {formData.bio && (
          <div>
            <h4 className="text-sm font-medium text-muted-foreground">Bio</h4>
            <p className="mt-2 text-sm">{formData.bio}</p>
          </div>
        )}
      </div>

      <div className="flex justify-between pt-4">
        <Button type="button" variant="outline" onClick={onPrev}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        <LoadingButton onClick={onSubmit} isLoading={isLoading} loadingText="Submitting...">
          <Check className="mr-2 h-4 w-4" />
          Complete Registration
        </LoadingButton>
      </div>
    </div>
  )
}

export default function VolunteerOnboardingPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const { currentStep, formData, updateFormData, nextStep, prevStep, resetForm } =
    useVolunteerFormStore()

  const progress = (currentStep / TOTAL_STEPS) * 100

  const handleStep1 = (data: VolunteerStep1Input) => {
    updateFormData(data)
    nextStep()
  }

  const handleStep2 = (data: VolunteerStep2Input) => {
    updateFormData(data)
    nextStep()
  }

  const handleStep3 = (data: VolunteerStep3Input) => {
    updateFormData(data)
    nextStep()
  }

  const handleSubmit = async () => {
    setIsLoading(true)
    try {
      const result = await createVolunteerProfile(formData as VolunteerFormData)

      if (result.success) {
        toast.success('Profile created successfully!')
        resetForm()
        router.push('/volunteer/dashboard')
      } else {
        toast.error(result.error ?? 'Failed to create profile')
      }
    } catch {
      toast.error('An unexpected error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  const stepTitles = [
    'Personal Information',
    'Skills',
    'Availability',
    'Review',
  ]

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary/5 via-background to-primary/10 px-4 py-8">
      <Card className="w-full max-w-2xl">
        <CardHeader className="space-y-4 text-center">
          <div className="flex justify-center">
            <Logo size="lg" />
          </div>
          <div>
            <CardTitle className="text-2xl">Volunteer Registration</CardTitle>
            <CardDescription>
              Step {currentStep} of {TOTAL_STEPS}: {stepTitles[currentStep - 1]}
            </CardDescription>
          </div>
          <Progress value={progress} className="h-2" />
        </CardHeader>
        <CardContent>
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              {currentStep === 1 && (
                <Step1Form onNext={handleStep1} defaultValues={formData} />
              )}
              {currentStep === 2 && (
                <Step2Form onNext={handleStep2} onPrev={prevStep} defaultValues={formData} />
              )}
              {currentStep === 3 && (
                <Step3Form onNext={handleStep3} onPrev={prevStep} defaultValues={formData} />
              )}
              {currentStep === 4 && (
                <ReviewStep
                  formData={formData}
                  onPrev={prevStep}
                  onSubmit={handleSubmit}
                  isLoading={isLoading}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </CardContent>
      </Card>
    </div>
  )
}
