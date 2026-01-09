import {
  Phone,
  MapPin,
  Clock,
} from 'lucide-react'

export const metadata = {
  title: 'Contact Us | Sahabhag',
  description: 'Get in touch with the Sahabhag team. We\'re here to help with any questions about volunteering or registering your institute.',
}

const contactInfo = [
  {
    icon: Phone,
    title: 'Call Us',
    description: 'Sanjay Bhandari',
    value: '+91 98697 05166',
    href: 'tel:+919869705166',
  },
  {
    icon: MapPin,
    title: 'Visit Us',
    description: 'Our office location',
    value: 'Garkheda, Chh. Sambhajinagar, MH',
    href: 'https://maps.app.goo.gl/uHvvffwL5NzfyY4d9',
  },
  {
    icon: Clock,
    title: 'Working Hours',
    description: 'When we are available',
    value: 'Mon - Sat: 10:00 AM - 6:00 PM',
    href: '#',
  },
]

export default function ContactPage() {
  return (
    <>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-primary/10 py-20 md:py-28">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="animate-slide-up mb-6 text-4xl font-bold tracking-tight md:text-5xl">
              Get in{' '}
              <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                Touch
              </span>
            </h1>
            <p className="animate-slide-up text-lg text-muted-foreground md:text-xl" style={{ animationDelay: '0.1s' }}>
              Have questions about Sahabhag? We&apos;re here to help. Reach out to us 
              and we&apos;ll get back to you as soon as possible.
            </p>
          </div>
        </div>
        <div className="absolute -bottom-40 -right-40 h-80 w-80 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute -top-40 -left-40 h-80 w-80 rounded-full bg-primary/5 blur-3xl" />
      </section>

      {/* Contact Info Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {contactInfo.map((info, index) => (
              <div
                key={info.title}
                className="animate-slide-up rounded-xl border bg-card p-6 text-center shadow-sm transition-all hover:shadow-md"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                  <info.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-1">{info.title}</h3>
                <p className="text-sm text-muted-foreground mb-2">{info.description}</p>
                {info.href !== '#' ? (
                  <a
                    href={info.href}
                    className="text-primary font-medium hover:underline"
                  >
                    {info.value}
                  </a>
                ) : (
                  <span className="text-foreground font-medium">{info.value}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
