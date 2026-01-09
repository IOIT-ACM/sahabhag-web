import Image from 'next/image'
import { CTASection } from '@/components/shared/cta-section'
import {
  Heart,
  Target,
  Users,
  Lightbulb,
  Globe,
  Award,
} from 'lucide-react'

export const metadata = {
  title: 'About Us | Sahabhag',
  description: 'Learn about Sahabhag - our mission to connect volunteers with educational institutes across India.',
}

const values = [
  {
    icon: Heart,
    title: 'Passion for Education',
    description: 'We believe education is the most powerful tool for change. Every child deserves access to quality learning.',
  },
  {
    icon: Users,
    title: 'Community First',
    description: 'We build bridges between volunteers and institutes, fostering a supportive community of educators.',
  },
  {
    icon: Lightbulb,
    title: 'Innovation',
    description: 'We leverage technology to make volunteering simple, efficient, and impactful for everyone involved.',
  },
  {
    icon: Globe,
    title: 'Accessibility',
    description: 'Our platform is free and open to all, ensuring no barriers to participating in educational volunteering.',
  },
]



export default function AboutPage() {
  return (
    <>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-primary/10 py-20 md:py-28">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="animate-slide-up mb-6 text-4xl font-bold tracking-tight md:text-5xl">
              About{' '}
              <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                Sahabhag
              </span>
            </h1>
            <p className="animate-slide-up text-lg text-muted-foreground md:text-xl" style={{ animationDelay: '0.1s' }}>
              We&apos;re on a mission to transform education in India by connecting passionate 
              volunteers with institutes that need their skills and dedication.
            </p>
          </div>
        </div>
        <div className="absolute -bottom-40 -right-40 h-80 w-80 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute -top-40 -left-40 h-80 w-80 rounded-full bg-primary/5 blur-3xl" />
      </section>

      {/* Mission Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div className="relative">
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl shadow-2xl">
                <Image
                  src="https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?w=800&h=600&fit=crop"
                  alt="Students in a classroom"
                  fill
                  className="object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -right-6 rounded-xl bg-primary p-6 text-primary-foreground shadow-lg">
                <Target className="h-8 w-8 mb-2" />
                <div className="text-2xl font-bold">Our Mission</div>
              </div>
            </div>
            <div>
              <h2 className="mb-6 text-3xl font-bold md:text-4xl">
                Bridging the Education Gap Through Volunteering
              </h2>
              <p className="mb-6 text-lg text-muted-foreground">
                Sahabhag (meaning &quot;participation&quot; in Hindi) was born from a simple observation: 
                there are countless skilled individuals who want to give back to education, and 
                numerous institutes that could benefit from their expertise.
              </p>
              <p className="mb-6 text-muted-foreground">
                Our platform serves as the bridge, making it easy for volunteers to find 
                meaningful opportunities and for institutes to access the talent they need. 
                We believe that by connecting the right people with the right opportunities, 
                we can create lasting positive change in education.
              </p>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2">
                  <Award className="h-5 w-5 text-primary" />
                  <span className="font-medium">Impact-Driven</span>
                </div>
                <div className="flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2">
                  <Globe className="h-5 w-5 text-primary" />
                  <span className="font-medium">Pan India</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="mb-4 text-3xl font-bold md:text-4xl">Our Core Values</h2>
            <p className="text-lg text-muted-foreground">
              The principles that guide everything we do at Sahabhag.
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {values.map((value, index) => (
              <div
                key={value.title}
                className="animate-slide-up rounded-xl border bg-card p-6 text-center shadow-sm"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                  <value.icon className="h-7 w-7 text-primary" />
                </div>
                <h3 className="mb-2 text-lg font-semibold">{value.title}</h3>
                <p className="text-sm text-muted-foreground">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>



      <CTASection />
    </>
  )
}
