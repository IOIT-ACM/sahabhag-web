import type { Metadata } from 'next'
import { Merriweather, Source_Sans_3 } from 'next/font/google'
import { Toaster } from 'sonner'
import './globals.css'

const merriweather = Merriweather({
  variable: '--font-serif',
  subsets: ['latin'],
  weight: ['400', '700'],
})

const sourceSans = Source_Sans_3({
  variable: '--font-sans',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
})

export const metadata: Metadata = {
  title: 'Sahabhag - Volunteer Education Matching Platform',
  description:
    'Connect volunteers with educational institutes across India. Join Sahabhag to make a difference in education.',
  keywords: ['volunteering', 'education', 'India', 'NGO', 'teaching', 'skill development'],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${merriweather.variable} ${sourceSans.variable} font-sans antialiased`}>
        {children}
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  )
}
