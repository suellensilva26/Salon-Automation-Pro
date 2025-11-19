"use client"
import React from 'react'

type IconName =
  | 'check'
  | 'reload'
  | 'x'
  | 'clock'
  | 'money'
  | 'calendar'
  | 'person'
  | 'nails'
  | 'sparkle'

type Props = {
  name: IconName
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | number
  color?: string
  className?: string
}

const sizeMap: Record<Exclude<Props['size'], number | undefined>, number> = {
  xs: 16,
  sm: 20,
  md: 24,
  lg: 32,
  xl: 48,
}

export default function Icon({ name, size = 'md', color, className }: Props) {
  const px = typeof size === 'number' ? size : sizeMap[size]
  const common = {
    width: px,
    height: px,
    fill: 'none',
    stroke: color || 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className,
  }

  switch (name) {
    case 'check':
      return (
        <svg {...common} viewBox="0 0 24 24">
          <path d="M20 6L9 17l-5-5" />
        </svg>
      )
    case 'reload':
      return (
        <svg {...common} viewBox="0 0 24 24">
          <path d="M4 4v6h6" />
          <path d="M20 20v-6h-6" />
          <path d="M5 10a7 7 0 0112-3l2 2" />
          <path d="M19 14a7 7 0 01-12 3l-2-2" />
        </svg>
      )
    case 'x':
      return (
        <svg {...common} viewBox="0 0 24 24">
          <path d="M18 6L6 18" />
          <path d="M6 6l12 12" />
        </svg>
      )
    case 'clock':
      return (
        <svg {...common} viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      )
    case 'money':
      return (
        <svg {...{...common, fill: 'none'}} viewBox="0 0 24 24">
          <rect x="4" y="6" width="16" height="12" rx="2" />
          <path d="M8 12h8" />
          <circle cx="12" cy="12" r="2.5" />
        </svg>
      )
    case 'calendar':
      return (
        <svg {...common} viewBox="0 0 24 24">
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M16 3v4M8 3v4M3 10h18" />
        </svg>
      )
    case 'person':
      return (
        <svg {...common} viewBox="0 0 24 24">
          <circle cx="12" cy="7" r="4" />
          <path d="M5 21a7 7 0 0114 0" />
        </svg>
      )
    case 'nails':
      return (
        <svg {...common} viewBox="0 0 24 24">
          <path d="M8 20h8" />
          <path d="M10 20l1-7a3 3 0 016 0l1 7" />
          <path d="M12 8h4l1 2H11z" />
        </svg>
      )
    case 'sparkle':
      return (
        <svg {...common} viewBox="0 0 24 24">
          <path d="M12 3l2.5 5L20 10l-5 2.5L12 20l-2.5-7.5L4 10l5.5-2z" />
        </svg>
      )
    default:
      return null
  }
}