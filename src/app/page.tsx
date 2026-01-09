import Link from 'next/link'
import { auth } from '@/lib/auth/config'
import { Button } from '@/components/ui/button'
import { Logo } from '@/components/shared/logo'
import { getRoleRedirectPath } from '@/lib/auth/utils'
import {
  GraduationCap,
  Users,
  Building2,
  Heart,
  ArrowRight,
  CheckCircle2,
  Sparkles,
} from 'lucide-react'

const features = [
  {
    icon: Users,
    title: 'For Volunteers',
    description:
      'Share your skills and make a difference in education. Register as a volunteer and get matched with institutes that need your expertise.',
  },
  {
    icon: Building2,
    title: 'For Institutes',
    description:
      'Find dedicated volunteers to support your educational mission. Post vacancies and connect with skilled individuals in your city.',
  },
  {
    icon: Heart,
    title: 'Community Impact',
    description:
      'Join a growing community of educators and learners. Together, we can bridge the education gap across India.',
  },
]

const stats = [
  { value: '20+', label: 'Cities' },
  { value: '12+', label: 'Skill Areas' },
  { value: 'Free', label: 'To Join' },
]

export default async function HomePage() {
  const session = await auth()

  return (
    <div className="flex min-h-screen flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Logo size="md" />
          <nav className="flex items-center gap-4">
            {session?.user ? (
              <Button asChild>
                <Link href={getRoleRedirectPath(session.user.role)}>
                  Go to Dashboard
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            ) : (
              <>
                <Button variant="ghost" asChild>
                  <Link href="/login">Sign In</Link>
                </Button>
                <Button asChild>
                  <Link href="/register">Get Started</Link>
                </Button>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-primary/10 py-20 md:py-32">
          <div className="container mx-auto px-4">
            <div className="mx-auto max-w-3xl text-center">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
                <Sparkles className="h-4 w-4" />
                Connecting Volunteers with Education
              </div>
              <h1 className="mb-6 text-4xl font-bold tracking-tight md:text-6xl">
                Empower Education Through{' '}
                <span className="text-primary">Volunteering</span>
              </h1>
              <p className="mb-8 text-lg text-muted-foreground md:text-xl">
                Sahabhag connects passionate volunteers with educational institutes across India.
                Share your skills, make an impact, and help shape the future of education.
              </p>
              <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
                <Button size="lg" asChild>
                  <Link href="/register">
                    Join as Volunteer
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link href="/register">Register Institute</Link>
                </Button>
              </div>
            </div>
          </div>

          {/* Background decoration */}
          <div className="absolute -bottom-40 -right-40 h-80 w-80 rounded-full bg-primary/5 blur-3xl" />
          <div className="absolute -top-40 -left-40 h-80 w-80 rounded-full bg-primary/5 blur-3xl" />
        </section>

        {/* Stats Section */}
        <section className="border-y bg-muted/30 py-12">
          <div className="container mx-auto px-4">
            <div className="flex flex-wrap items-center justify-center gap-12 md:gap-24">
              {stats.map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="text-3xl font-bold text-primary md:text-4xl">{stat.value}</div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <h2 className="mb-4 text-3xl font-bold">How Sahabhag Works</h2>
              <p className="text-muted-foreground">
                A simple platform connecting those who want to teach with those who need teachers.
              </p>
            </div>
            <div className="grid gap-8 md:grid-cols-3">
              {features.map((feature) => (
                <div
                  key={feature.title}
                  className="rounded-xl border bg-card p-6 shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="mb-2 text-xl font-semibold">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Benefits Section */}
        <section className="bg-muted/30 py-20">
          <div className="container mx-auto px-4">
            <div className="grid gap-12 md:grid-cols-2 md:items-center">
              <div>
                <h2 className="mb-6 text-3xl font-bold">Why Join Sahabhag?</h2>
                <div className="space-y-4">
                  {[
                    'Connect with institutes in your city',
                    'Flexible volunteering schedules',
                    'Multiple skill areas to choose from',
                    'Make a real impact in education',
                    'Join a community of passionate educators',
                    'Free to use for everyone',
                  ].map((benefit) => (
                    <div key={benefit} className="flex items-center gap-3">
                      <CheckCircle2 className="h-5 w-5 text-primary" />
                      <span>{benefit}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-xl border bg-card p-8 shadow-lg">
                <div className="mb-6 flex items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary">
                    <GraduationCap className="h-8 w-8 text-primary-foreground" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold">Ready to Make a Difference?</h3>
                    <p className="text-muted-foreground">Join Sahabhag today</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <Button className="w-full" size="lg" asChild>
                    <Link href="/register">Create Free Account</Link>
                  </Button>
                  <p className="text-center text-sm text-muted-foreground">
                    Already have an account?{' '}
                    <Link href="/login" className="font-medium text-primary hover:underline">
                      Sign in
                    </Link>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <Logo size="sm" />
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} Sahabhag. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
