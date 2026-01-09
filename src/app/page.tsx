import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { SiteHeader } from '@/components/shared/site-header'
import { SiteFooter } from '@/components/shared/site-footer'
import { CTASection } from '@/components/shared/cta-section'
import {
  Users,
  Building2,
  Heart,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  BookOpen,
  Target,
  Handshake,
  Quote,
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
  { value: '500+', label: 'Volunteers' },
  { value: '100+', label: 'Institutes' },
  { value: '20+', label: 'Cities' },
  { value: '1000+', label: 'Students Impacted' },
]

const steps = [
  {
    number: '01',
    title: 'Create Your Profile',
    description: 'Sign up as a volunteer or register your institute. Complete your profile with skills, availability, and preferences.',
    icon: BookOpen,
  },
  {
    number: '02',
    title: 'Find Opportunities',
    description: 'Browse available positions or post vacancies. Our matching system helps connect the right people with the right opportunities.',
    icon: Target,
  },
  {
    number: '03',
    title: 'Start Contributing',
    description: 'Once matched, begin your volunteering journey. Track your impact and build meaningful connections in education.',
    icon: Handshake,
  },
]

const testimonials = [
  {
    quote: 'Sahabhag helped me find the perfect volunteer opportunity. I now teach mathematics to underprivileged children every weekend.',
    name: 'Priya Sharma',
    role: 'Volunteer, Delhi',
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face',
  },
  {
    quote: 'Finding quality volunteers was always a challenge. With Sahabhag, we now have a steady stream of passionate educators joining us.',
    name: 'Rajesh Kumar',
    role: 'Director, Hope Foundation School',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
  },
  {
    quote: 'The platform is so easy to use. I can manage my schedule and pick opportunities that fit my expertise and availability.',
    name: 'Anita Desai',
    role: 'Volunteer, Mumbai',
    image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face',
  },
]

const skillAreas = [
  'Mathematics', 'Science', 'English', 'Computer Skills',
  'Arts & Crafts', 'Music', 'Sports', 'Career Counseling',
  'Life Skills', 'Spoken English', 'Coding', 'General Tutoring',
]

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-primary/10 py-20 md:py-32">
          <div className="container mx-auto px-4">
            <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
              <div className="max-w-xl">
                <div className="animate-fade-in mb-6 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
                  <Sparkles className="h-4 w-4" />
                  Connecting Volunteers with Education
                </div>
                <h1 className="animate-slide-up mb-6 text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl">
                  Empower Education Through{' '}
                  <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                    Volunteering
                  </span>
                </h1>
                <p className="animate-slide-up mb-8 text-lg text-muted-foreground" style={{ animationDelay: '0.1s' }}>
                  Sahabhag connects passionate volunteers with educational institutes across India.
                  Share your skills, make an impact, and help shape the future of education.
                </p>
                <div className="animate-slide-up flex flex-col gap-4 sm:flex-row" style={{ animationDelay: '0.2s' }}>
                  <Button size="lg" asChild className="group">
                    <Link href="/register">
                      Join as Volunteer
                      <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </Button>
                  <Button size="lg" variant="outline" asChild>
                    <Link href="/register">Register Institute</Link>
                  </Button>
                </div>
              </div>
              <div className="relative hidden lg:block">
                <div className="relative aspect-square overflow-hidden rounded-2xl shadow-2xl">
                  <Image
                    src="https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=800&h=800&fit=crop"
                    alt="Students learning together"
                    fill
                    className="object-cover"
                    priority
                  />
                </div>
                <div className="absolute -bottom-6 -left-6 rounded-xl bg-card p-4 shadow-lg border">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                      <Users className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold">500+</div>
                      <div className="text-sm text-muted-foreground">Active Volunteers</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Background decoration */}
          <div className="absolute -bottom-40 -right-40 h-80 w-80 rounded-full bg-primary/5 blur-3xl" />
          <div className="absolute -top-40 -left-40 h-80 w-80 rounded-full bg-primary/5 blur-3xl" />
        </section>

        {/* Stats Section */}
        <section className="border-y bg-muted/30 py-16">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
              {stats.map((stat, index) => (
                <div
                  key={stat.label}
                  className="animate-slide-up text-center"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="text-3xl font-bold text-primary md:text-4xl">{stat.value}</div>
                  <div className="text-sm text-muted-foreground mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <h2 className="mb-4 text-3xl font-bold md:text-4xl">How Sahabhag Works</h2>
              <p className="text-lg text-muted-foreground">
                A simple platform connecting those who want to teach with those who need teachers.
              </p>
            </div>
            <div className="grid gap-8 md:grid-cols-3">
              {features.map((feature, index) => (
                <div
                  key={feature.title}
                  className="group animate-slide-up rounded-xl border bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 transition-colors group-hover:bg-primary/20">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="mb-2 text-xl font-semibold">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Image Section */}
        <section className="py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
              <div className="relative">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-4">
                    <div className="relative aspect-[4/5] overflow-hidden rounded-xl shadow-lg">
                      <Image
                        src="https://images.unsplash.com/photo-1577896851231-70ef18881754?w=400&h=500&fit=crop"
                        alt="Teacher helping student"
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="relative aspect-square overflow-hidden rounded-xl shadow-lg">
                      <Image
                        src="https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=300&h=300&fit=crop"
                        alt="Students in classroom"
                        fill
                        className="object-cover"
                      />
                    </div>
                  </div>
                  <div className="space-y-4 pt-8">
                    <div className="relative aspect-square overflow-hidden rounded-xl shadow-lg">
                      <Image
                        src="https://images.unsplash.com/photo-1509062522246-3755977927d7?w=300&h=300&fit=crop"
                        alt="Group learning session"
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="relative aspect-[4/5] overflow-hidden rounded-xl shadow-lg">
                      <Image
                        src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=400&h=500&fit=crop"
                        alt="Volunteers collaborating"
                        fill
                        className="object-cover"
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="lg:pl-8">
                <h2 className="mb-6 text-3xl font-bold md:text-4xl">
                  Making Education Accessible for Everyone
                </h2>
                <p className="mb-6 text-lg text-muted-foreground">
                  At Sahabhag, we believe that quality education should be accessible to all. 
                  Our platform bridges the gap between skilled volunteers and educational 
                  institutions that need support.
                </p>
                <div className="space-y-4 mb-8">
                  {[
                    'Connect with institutes in your city',
                    'Flexible volunteering schedules',
                    'Multiple skill areas to choose from',
                    'Make a real impact in education',
                    'Join a community of passionate educators',
                    'Free to use for everyone',
                  ].map((benefit) => (
                    <div key={benefit} className="flex items-center gap-3">
                      <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0" />
                      <span>{benefit}</span>
                    </div>
                  ))}
                </div>
                <Button size="lg" asChild>
                  <Link href="/about">Learn More About Us</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Steps Section */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <h2 className="mb-4 text-3xl font-bold md:text-4xl">Get Started in 3 Simple Steps</h2>
              <p className="text-lg text-muted-foreground">
                Join our community and start making a difference in education today.
              </p>
            </div>
            <div className="grid gap-8 md:grid-cols-3">
              {steps.map((step, index) => (
                <div key={step.number} className="relative">
                  <div className="mb-4 text-6xl font-bold text-primary/10">{step.number}</div>
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                    <step.icon className="h-7 w-7" />
                  </div>
                  <h3 className="mb-2 text-xl font-semibold">{step.title}</h3>
                  <p className="text-muted-foreground">{step.description}</p>
                  {index < steps.length - 1 && (
                    <div className="hidden md:block absolute top-12 left-[60%] w-[80%] border-t-2 border-dashed border-primary/20" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Skills Section */}
        <section className="py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <h2 className="mb-4 text-3xl font-bold md:text-4xl">Skill Areas We Cover</h2>
              <p className="text-lg text-muted-foreground">
                From academics to life skills, find opportunities that match your expertise.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3 max-w-3xl mx-auto">
              {skillAreas.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border bg-card px-4 py-2 text-sm font-medium shadow-sm transition-all hover:shadow-md hover:border-primary/50"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <h2 className="mb-4 text-3xl font-bold md:text-4xl">What Our Community Says</h2>
              <p className="text-lg text-muted-foreground">
                Hear from volunteers and institutes who are part of the Sahabhag family.
              </p>
            </div>
            <div className="grid gap-8 md:grid-cols-3">
              {testimonials.map((testimonial, index) => (
                <div
                  key={testimonial.name}
                  className="animate-slide-up rounded-xl border bg-card p-6 shadow-sm"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <Quote className="h-8 w-8 text-primary/20 mb-4" />
                  <p className="text-muted-foreground mb-6">&ldquo;{testimonial.quote}&rdquo;</p>
                  <div className="flex items-center gap-3">
                    <div className="relative h-12 w-12 overflow-hidden rounded-full">
                      <Image
                        src={testimonial.image}
                        alt={testimonial.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <div className="font-semibold">{testimonial.name}</div>
                      <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <CTASection
          title="Ready to Make a Difference?"
          description="Join thousands of volunteers and institutes working together to transform education in India."
          primaryButtonText="Get Started for Free"
        />
      </main>

      <SiteFooter />
    </div>
  )
}
