import Image from 'next/image'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { CTASection } from '@/components/shared/cta-section'
import {
  UserPlus,
  Search,
  FileText,
  CheckCircle,
  Users,
  Building2,
  ArrowRight,
  Sparkles,
  ClipboardList,
  Handshake,
  Star,
} from 'lucide-react'

export const metadata = {
  title: 'How It Works | Sahabhag',
  description: 'Learn how Sahabhag connects volunteers with educational institutes in a few simple steps.',
}

const volunteerSteps = [
  {
    step: 1,
    icon: UserPlus,
    title: 'Create Your Profile',
    description: 'Sign up for free and create your volunteer profile. Add your skills, availability, city, and a brief bio about your background.',
  },
  {
    step: 2,
    icon: Search,
    title: 'Browse Opportunities',
    description: 'Explore available volunteering opportunities in your city. Filter by skills, schedule, and type of institute.',
  },
  {
    step: 3,
    icon: FileText,
    title: 'Apply to Positions',
    description: 'Found an opportunity that matches your interests? Apply with a single click. The institute will review your profile.',
  },
  {
    step: 4,
    icon: CheckCircle,
    title: 'Get Matched & Start',
    description: 'Once accepted, connect with the institute and begin your volunteering journey. Track your contributions and impact.',
  },
]

const instituteSteps = [
  {
    step: 1,
    icon: Building2,
    title: 'Register Your Institute',
    description: 'Create an account for your educational institute. Provide details about your organization, location, and mission.',
  },
  {
    step: 2,
    icon: ClipboardList,
    title: 'Post Vacancies',
    description: 'Create detailed vacancy listings specifying the skills needed, schedule, and description of the role.',
  },
  {
    step: 3,
    icon: Users,
    title: 'Review Applications',
    description: 'Receive applications from interested volunteers. Review their profiles, skills, and experience.',
  },
  {
    step: 4,
    icon: Handshake,
    title: 'Accept & Collaborate',
    description: 'Accept suitable candidates and start collaborating. Manage your volunteer roster through the platform.',
  },
]

const benefits = [
  {
    title: 'Free Forever',
    description: 'No hidden fees or premium features. Sahabhag is completely free for everyone.',
    icon: Sparkles,
  },
  {
    title: 'Verified Profiles',
    description: 'All profiles go through a verification process to ensure quality and safety.',
    icon: CheckCircle,
  },
  {
    title: 'Smart Matching',
    description: 'Our system suggests the best matches based on skills, location, and availability.',
    icon: Star,
  },
]

export default function HowItWorksPage() {
  return (
    <>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-primary/10 py-20 md:py-28">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="animate-slide-up mb-6 text-4xl font-bold tracking-tight md:text-5xl">
              How{' '}
              <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                Sahabhag
              </span>{' '}
              Works
            </h1>
            <p className="animate-slide-up text-lg text-muted-foreground md:text-xl" style={{ animationDelay: '0.1s' }}>
              Getting started is simple. Whether you&apos;re a volunteer or an institute, 
              our platform makes connecting effortless.
            </p>
          </div>
        </div>
        <div className="absolute -bottom-40 -right-40 h-80 w-80 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute -top-40 -left-40 h-80 w-80 rounded-full bg-primary/5 blur-3xl" />
      </section>

      {/* Volunteer Steps */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary mb-4">
                <Users className="h-4 w-4" />
                For Volunteers
              </div>
              <h2 className="mb-6 text-3xl font-bold md:text-4xl">
                Start Volunteering in 4 Easy Steps
              </h2>
              <p className="mb-8 text-lg text-muted-foreground">
                Join thousands of volunteers making a difference in education. 
                The process is simple and takes just a few minutes.
              </p>
              <div className="space-y-6">
                {volunteerSteps.map((item, index) => (
                  <div
                    key={item.step}
                    className="animate-slide-up flex gap-4"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <div className="flex-shrink-0">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground font-bold">
                        {item.step}
                      </div>
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1 flex items-center gap-2">
                        <item.icon className="h-4 w-4 text-primary" />
                        {item.title}
                      </h3>
                      <p className="text-muted-foreground text-sm">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-8">
                <Button size="lg" asChild>
                  <Link href="/register">
                    Join as Volunteer
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
            <div className="relative hidden lg:block">
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl shadow-2xl">
                <Image
                  src="https://images.unsplash.com/photo-1531545514256-b1400bc00f31?w=600&h=750&fit=crop"
                  alt="Volunteer teaching"
                  fill
                  className="object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -left-6 rounded-xl bg-card p-4 shadow-lg border">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold">Profile Verified</div>
                    <div className="text-xs text-muted-foreground">Ready to volunteer</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Institute Steps */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div className="relative hidden lg:block order-2 lg:order-1">
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl shadow-2xl">
                <Image
                  src="https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=600&h=750&fit=crop"
                  alt="Educational institute"
                  fill
                  className="object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -right-6 rounded-xl bg-card p-4 shadow-lg border">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                    <Users className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold">5 New Applications</div>
                    <div className="text-xs text-muted-foreground">Review candidates</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="order-1 lg:order-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary mb-4">
                <Building2 className="h-4 w-4" />
                For Institutes
              </div>
              <h2 className="mb-6 text-3xl font-bold md:text-4xl">
                Find Volunteers for Your Institute
              </h2>
              <p className="mb-8 text-lg text-muted-foreground">
                Access a pool of passionate educators ready to support your mission. 
                Post vacancies and start receiving applications today.
              </p>
              <div className="space-y-6">
                {instituteSteps.map((item, index) => (
                  <div
                    key={item.step}
                    className="animate-slide-up flex gap-4"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <div className="flex-shrink-0">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground font-bold">
                        {item.step}
                      </div>
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1 flex items-center gap-2">
                        <item.icon className="h-4 w-4 text-primary" />
                        {item.title}
                      </h3>
                      <p className="text-muted-foreground text-sm">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-8">
                <Button size="lg" asChild>
                  <Link href="/register">
                    Register Institute
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="mb-4 text-3xl font-bold md:text-4xl">Why Choose Sahabhag?</h2>
            <p className="text-lg text-muted-foreground">
              Built with both volunteers and institutes in mind.
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-3">
            {benefits.map((benefit, index) => (
              <div
                key={benefit.title}
                className="animate-slide-up rounded-xl border bg-card p-6 text-center shadow-sm"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                  <benefit.icon className="h-7 w-7 text-primary" />
                </div>
                <h3 className="mb-2 text-lg font-semibold">{benefit.title}</h3>
                <p className="text-sm text-muted-foreground">{benefit.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CTASection
        title="Ready to Get Started?"
        description="Join the Sahabhag community today and start making a difference in education."
      />
    </>
  )
}
