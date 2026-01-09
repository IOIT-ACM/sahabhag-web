'use client'

import { useState, useEffect, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Spinner } from '@/components/shared/spinner'
import { INDIAN_CITIES, ORGANIZATION_TYPES } from '@/lib/validations/institute'
import { getInstituteProfile, updateInstituteProfile } from '@/app/actions/institute'
import { toast } from 'sonner'
import { ArrowLeft, Save } from 'lucide-react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import type { InstituteRegistrationInput } from '@/lib/validations/institute'

type ProfileData = {
  instituteName: string
  contactPerson: string
  phone: string
  address: string
  city: InstituteRegistrationInput['city'] | ''
  organizationType: InstituteRegistrationInput['organizationType'] | ''
}

export default function InstituteEditProfilePage() {
  const router = useRouter()
  const { data: session } = useSession()
  const [isPending, startTransition] = useTransition()
  const [isLoading, setIsLoading] = useState(true)
  const [profile, setProfile] = useState<ProfileData>({
    instituteName: '',
    contactPerson: '',
    phone: '',
    address: '',
    city: '',
    organizationType: '',
  })

  useEffect(() => {
    const fetchProfile = async () => {
      if (!session?.user?.id) return

      try {
        const result = await getInstituteProfile(session.user.id)

        if (result.success && result.data) {
          setProfile({
            instituteName: result.data.instituteName || '',
            contactPerson: result.data.contactPerson || '',
            phone: result.data.phone || '',
            address: result.data.address || '',
            city: (result.data.city as ProfileData['city']) || '',
            organizationType: (result.data.organizationType as ProfileData['organizationType']) || '',
          })
        }
      } catch {
        toast.error('Failed to load profile')
      } finally {
        setIsLoading(false)
      }
    }
    
    if (session?.user?.id) {
      fetchProfile()
    }
  }, [session?.user?.id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!profile.instituteName || !profile.contactPerson || !profile.phone || !profile.address || !profile.city || !profile.organizationType) {
      toast.error('Please fill in all required fields')
      return
    }

    startTransition(async () => {
      try {
        // Type assertion is safe because we validated all fields above
        const result = await updateInstituteProfile(profile as InstituteRegistrationInput)

        if (result.success) {
          toast.success('Profile updated successfully')
          router.push('/institute/dashboard')
        } else {
          toast.error(result.error || 'Failed to update profile')
        }
      } catch {
        toast.error('Failed to update profile')
      }
    })
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner size="lg" />
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/institute/dashboard">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Edit Profile</h1>
          <p className="text-muted-foreground mt-1">Update your institute information</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Institute Information</CardTitle>
            <CardDescription>Keep your organization details up to date</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="instituteName">Institute Name *</Label>
              <Input
                id="instituteName"
                value={profile.instituteName}
                onChange={(e) => setProfile((prev) => ({ ...prev, instituteName: e.target.value }))}
                placeholder="Enter institute name"
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="contactPerson">Contact Person *</Label>
                <Input
                  id="contactPerson"
                  value={profile.contactPerson}
                  onChange={(e) => setProfile((prev) => ({ ...prev, contactPerson: e.target.value }))}
                  placeholder="Primary contact name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number *</Label>
                <Input
                  id="phone"
                  value={profile.phone}
                  onChange={(e) => setProfile((prev) => ({ ...prev, phone: e.target.value }))}
                  placeholder="10-digit phone number"
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="city">City *</Label>
                <Select
                  value={profile.city}
                  onValueChange={(value) => setProfile((prev) => ({ ...prev, city: value as ProfileData['city'] }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select city" />
                  </SelectTrigger>
                  <SelectContent>
                    {INDIAN_CITIES.map((city) => (
                      <SelectItem key={city} value={city}>
                        {city}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="organizationType">Organization Type *</Label>
                <Select
                  value={profile.organizationType}
                  onValueChange={(value) => setProfile((prev) => ({ ...prev, organizationType: value as ProfileData['organizationType'] }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {ORGANIZATION_TYPES.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Address *</Label>
              <Textarea
                id="address"
                value={profile.address}
                onChange={(e) => setProfile((prev) => ({ ...prev, address: e.target.value }))}
                placeholder="Enter complete address"
                rows={3}
              />
            </div>

            <div className="flex justify-end gap-4 pt-4">
              <Button variant="outline" type="button" asChild>
                <Link href="/institute/dashboard">Cancel</Link>
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? (
                  <>
                    <Spinner className="mr-2" size="sm" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Save Changes
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  )
}
