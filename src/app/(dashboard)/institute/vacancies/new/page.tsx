'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { vacancySchema, SKILLS, type VacancyInput } from '@/lib/validations/institute'
import { createVacancy } from '@/app/actions/institute'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { LoadingButton } from '@/components/shared/loading-button'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default function NewVacancyPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  const form = useForm<VacancyInput>({
    resolver: zodResolver(vacancySchema),
    defaultValues: {
      title: '',
      description: '',
      requiredSkills: [],
      duration: '',
      status: 'OPEN',
    },
  })

  async function onSubmit(data: VacancyInput) {
    setIsLoading(true)
    try {
      const result = await createVacancy(data)

      if (result.success) {
        toast.success('Vacancy posted successfully!')
        router.push('/institute/vacancies')
      } else {
        if (result.errors) {
          Object.entries(result.errors).forEach(([key, messages]) => {
            if (messages?.[0]) {
              form.setError(key as keyof VacancyInput, { message: messages[0] })
            }
          })
        } else {
          toast.error(result.error ?? 'Failed to create vacancy')
        }
      }
    } catch {
      toast.error('An unexpected error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/institute/vacancies">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Post New Vacancy</h1>
          <p className="text-muted-foreground">Create a new volunteer position</p>
        </div>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Vacancy Details</CardTitle>
          <CardDescription>
            Fill in the details for your volunteer vacancy
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Mathematics Teacher for Class 10" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Describe the role, responsibilities, and expectations..."
                        className="min-h-[120px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="requiredSkills"
                render={() => (
                  <FormItem>
                    <FormLabel>Required Skills</FormLabel>
                    <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                      {SKILLS.map((skill) => (
                        <FormField
                          key={skill}
                          control={form.control}
                          name="requiredSkills"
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
                name="duration"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Duration (Optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., 3 months, 6 months, ongoing" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex gap-4">
                <Button variant="outline" type="button" asChild>
                  <Link href="/institute/vacancies">Cancel</Link>
                </Button>
                <LoadingButton type="submit" isLoading={isLoading} loadingText="Posting...">
                  Post Vacancy
                </LoadingButton>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}
