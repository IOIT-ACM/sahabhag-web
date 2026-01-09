import Link from 'next/link'
import { GraduationCap } from 'lucide-react'
import { APP_NAME } from '@/lib/constants'

interface LogoProps {
  showText?: boolean
  size?: 'sm' | 'md' | 'lg'
}

const sizeMap = {
  sm: { icon: 'h-6 w-6', text: 'text-lg' },
  md: { icon: 'h-8 w-8', text: 'text-xl' },
  lg: { icon: 'h-10 w-10', text: 'text-2xl' },
}

export function Logo({ showText = true, size = 'md' }: LogoProps) {
  const sizes = sizeMap[size]

  return (
    <Link href="/" className="flex items-center gap-2">
      <GraduationCap className={`${sizes.icon} text-primary`} />
      {showText && (
        <span className={`${sizes.text} font-bold tracking-tight`}>{APP_NAME}</span>
      )}
    </Link>
  )
}
