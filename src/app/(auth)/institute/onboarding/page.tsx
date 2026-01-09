'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import {
  instituteRegistrationSchema,
  INDIAN_CITIES,
  ORGANIZATION_TYPES,
  type InstituteRegistrationInput,
} from '@/lib/validations/institute'
import { createInstituteProfile } from '@/app/actions/institute'
import { useInstituteFormStore } from '@/store/institute-form'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { LoadingButton } from '@/components/shared/loading-button'
import { Logo } from '@/components/shared/logo'
import { Building2, School, Users } from 'lucide-react'

const orgTypeIcons = {
  NGO: Users,
  School: School,
  'Skill Center': Building2,
}

export default function InstituteOnboardingPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const { formData, updateFormData, resetForm } = useInstituteFormStore()

  const form = useForm<InstituteRegistrationInput>({
    resolver: zodResolver(instituteRegistrationSchema),
    defaultValues: {
      instituteName: formData.instituteName ?? '',
      contactPerson: formData.contactPerson ?? '',
      phone: formData.phone ?? '',
      address: formData.address ?? '',
      city: formData.city,
      organizationType: formData.organizationType,
    },
  })

  async function onSubmit(data: InstituteRegistrationInput) {
    setIsLoading(true)
    updateFormData(data)

    try {
      const result = await createInstituteProfile(data)

      if (result.success) {
        toast.success('Institute profile created successfully!')
        resetForm()
        router.push('/institute/dashboard')
      } else {
        if (result.errors) {
          Object.entries(result.errors).forEach(([key, messages]) => {
            if (messages?.[0]) {
              form.setError(key as keyof InstituteRegistrationInput, { message: messages[0] })
            }
          })
        } else {
          toast.error(result.error ?? 'Failed to create profile')
        }
      }
    } catch {
      toast.error('An unexpected error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary/5 via-background to-primary/10 px-4 py-8">
      <Card className="w-full max-w-2xl">
        <CardHeader className="space-y-4 text-center">
          <div className="flex justify-center">
            <Logo size="lg" />
          </div>
          <div>
            <CardTitle className="text-2xl">Institute Registration</CardTitle>
            <CardDescription>
              Complete your institute profile to start finding volunteers
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="instituteName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Institute Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter your institute name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="contactPerson"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Contact Person</FormLabel>
                      <FormControl>
                        <Input placeholder="Contact person name" {...field} />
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
              </div>

              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Address</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Complete address of your institute"
                        className="min-h-[80px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="city"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>City</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select city" />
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

                <FormField
                  control={form.control}
                  name="organizationType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Organization Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {ORGANIZATION_TYPES.map((type) => {
                            const Icon = orgTypeIcons[type]
                            return (
                              <SelectItem key={type} value={type}>
                                <div className="flex items-center gap-2">
                                  <Icon className="h-4 w-4" />
                                  <span>{type}</span>
                                </div>
                              </SelectItem>
                            )
                          })}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="pt-4">
                <LoadingButton
                  type="submit"
                  className="w-full"
                  isLoading={isLoading}
                  loadingText="Creating profile..."
                >
                  Complete Registration
                </LoadingButton>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}
