import React from 'react'
import clsx from 'clsx'

type BadgeProps = {
  children: React.ReactNode
  variant?: 'success' | 'warning' | 'info' | 'custom'
  color?: string // usado quando variant = 'custom'
  className?: string
}

export default function Badge({ children, variant = 'success', color, className = '' }: BadgeProps) {
  const base = 'inline-flex items-center gap-[6px] px-3 py-[6px] rounded-[20px] text-[12px] font-semibold uppercase tracking-[0.5px]'
  const variants: Record<string, string> = {
    success: 'bg-mint text-white',
    warning: 'bg-orangeSoft text-white',
    info: 'bg-blueDeep text-white',
    custom: ''
  }
  const style = clsx(base, variants[variant], className)
  const inlineStyle = variant === 'custom' && color ? { backgroundColor: color, color: '#FFFFFF' } : undefined
  return (
    <span className={style} style={inlineStyle}>
      {children}
    </span>
  )
}