import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowRight } from 'lucide-react'

interface CTASectionProps {
  title?: string
  description?: string
  primaryButtonText?: string
  primaryButtonHref?: string
  secondaryButtonText?: string
  secondaryButtonHref?: string
}

export function CTASection({
  title = 'Join Our Mission',
  description = "Whether you're a volunteer looking to contribute or an institute seeking support, we'd love to have you as part of the Sahabhag family.",
  primaryButtonText = 'Get Started',
  primaryButtonHref = '/register',
  secondaryButtonText = 'Contact Us',
  secondaryButtonHref = '/contact',
}: CTASectionProps) {
  return (
    <section className="py-20 bg-primary text-primary-foreground">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="mb-4 text-3xl font-bold md:text-4xl">{title}</h2>
          <p className="mb-8 text-lg text-primary-foreground/80">{description}</p>
          <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
            <Button size="lg" asChild className="bg-white text-primary hover:bg-white/90">
              <Link href={primaryButtonHref}>
                {primaryButtonText}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button
              size="lg"
              asChild
              className="border-2 border-white bg-transparent text-white hover:bg-white/10"
            >
              <Link href={secondaryButtonHref}>{secondaryButtonText}</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
