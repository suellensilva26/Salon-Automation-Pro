import { ReactNode } from 'react'

type Props = {
  children: ReactNode
  variant?: 'default' | 'soft' | 'gradient' | 'primary'
  className?: string
}

export default function Card({ children, variant = 'default', className = '' }: Props) {
  const base = 'rounded-xl p-6 shadow-soft'
  const variants: Record<string, string> = {
    default: 'border border-[#EAEAEA] bg-white',
    soft: 'bg-soft-gradient',
    gradient: 'bg-hero-gradient text-white',
    primary: 'rounded-2xl p-6 md:p-8 border border-[#F0F0F0] bg-white shadow-[0_8px_32px_rgba(0,0,0,0.08)] transition-all duration-300'
  }
  return <div className={`${base} ${variants[variant]} ${className}`}>{children}</div>
}