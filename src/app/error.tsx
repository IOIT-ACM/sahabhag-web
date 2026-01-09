'use client'

import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Logo } from '@/components/shared/logo'
import { AlertTriangle } from 'lucide-react'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-destructive/5 via-background to-destructive/10 px-4">
      <div className="text-center">
        <div className="mb-6 flex justify-center">
          <div className="rounded-full bg-destructive/10 p-6">
            <AlertTriangle className="h-16 w-16 text-destructive" />
          </div>
        </div>
        <h1 className="mb-2 text-3xl font-bold">Something went wrong!</h1>
        <p className="mb-8 text-muted-foreground">
          An unexpected error occurred. Please try again.
        </p>
        <Button onClick={reset}>Try Again</Button>
      </div>
      <div className="mt-12">
        <Logo size="sm" />
      </div>
    </div>
  )
}
