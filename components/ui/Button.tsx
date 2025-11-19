"use client"

import React from 'react'

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'tertiary' | 'ghost' | 'cta' | 'accent' | 'info' | 'warn'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
}

export default function Button({ variant = 'primary', size = 'md', className = '', disabled, loading = false, children, ...props }: ButtonProps) {
  const base = 'inline-flex items-center justify-center w-full sm:w-auto translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-purpleLux transition'
  const sizes: Record<string, string> = {
    sm: 'px-4 py-2 text-sm sm:min-h-12 min-h-12',
    md: 'px-6 py-[14px] text-base sm:min-h-14 min-h-12',
    lg: 'px-8 py-4 text-[16px] sm:min-h-14 min-h-12'
  }
  const ctaBase = 'rounded-xl sm:rounded-xl font-poppins font-semibold tracking-[0.5px] cursor-pointer transition-all duration-300 [transition-timing-function:cubic-bezier(0.34,1.56,0.64,1)]'
  const ctaColors = disabled || loading
    ? 'bg-[#CCCCCC] text-white'
    : 'bg-gradient-to-r from-[#FF6B9D] to-[#C740A8] text-white hover:from-[#FF5288] hover:to-[#B530A0] active:from-[#E55577] active:to-[#A0208E]'
  const ctaEffects = disabled || loading
    ? 'opacity-60 shadow-none cursor-not-allowed'
    : 'shadow-[0_4px_15px_rgba(199,64,168,0.3)] hover:shadow-[0_8px_25px_rgba(199,64,168,0.4)] active:shadow-[0_2px_10px_rgba(199,64,168,0.25)] hover:-translate-y-[2px] active:translate-y-0'

  const secondaryBase = 'rounded-xl font-poppins font-medium tracking-[0.3px] border-2 '
  const secondaryColors = 'bg-[#F5F5F5] text-[#FF6B9D] border-[#FFE0ED] hover:bg-[#FFF0F7] hover:border-[#FF6B9D] active:bg-[#FFE0ED] active:border-[#FF6B9D]'
  const secondaryEffects = 'transition-all duration-200 ease-out hover:shadow-[0_4px_12px_rgba(255,107,157,0.15)] hover:-translate-y-[1px] active:translate-y-0'

  const tertiaryBase = 'rounded-[10px] font-poppins text-[14px] tracking-[0.2px] border'
  const tertiaryColors = 'bg-transparent text-[#999999] border-[#EEEEEE] hover:text-[#FF6B9D] hover:border-[#FFE0ED] hover:bg-[#FFF5F9] active:text-[#C740A8] active:bg-[#FFE0ED] active:border-[#FF6B9D]'
  const tertiaryEffects = 'transition-all duration-200 ease-out hover:shadow-[0_2px_8px_rgba(255,107,157,0.1)]'

  const otherVariants: Record<string, string> = {
    accent: 'rounded-xl font-poppins font-semibold bg-mint text-white hover:opacity-90',
    info: 'rounded-xl font-poppins font-semibold bg-blueDeep text-white hover:opacity-90',
    warn: 'rounded-xl font-poppins font-semibold bg-orangeSoft text-white hover:opacity-90',
    ghost: 'rounded-xl font-poppins font-medium bg-transparent text-grayElegant hover:bg-gray-100'
  }

  let variantClasses = ''
  switch (variant) {
    case 'primary':
    case 'cta':
      variantClasses = `${ctaBase} ${ctaColors} ${ctaEffects}`
      break
    case 'secondary':
      variantClasses = `${secondaryBase} ${secondaryColors} ${secondaryEffects}`
      break
    case 'tertiary':
      variantClasses = `${tertiaryBase} ${tertiaryColors} ${tertiaryEffects}`
      break
    default:
      variantClasses = otherVariants[variant] || otherVariants['accent']
  }

  const style = `${base} ${sizes[size]} ${variantClasses} ${className}`

  const spinnerColors: Record<string, string> = {
    cta: 'border-white/60 border-t-white',
    primary: 'border-white/60 border-t-white',
    secondary: 'border-[#FF6B9D]/60 border-t-[#FF6B9D]',
    tertiary: 'border-[#999999]/60 border-t-[#999999]',
    accent: 'border-white/60 border-t-white',
    info: 'border-white/60 border-t-white',
    warn: 'border-white/60 border-t-white',
    ghost: 'border-[#3F3F3F]/60 border-t-[#3F3F3F]'
  }

  return (
    <button className={style} disabled={disabled || loading} aria-busy={loading} {...props}>
      <span className="inline-flex items-center gap-2">
        {loading && (
          <span className={`inline-block w-4 h-4 rounded-full border-2 animate-spin ${spinnerColors[variant] || spinnerColors['primary']}`} />
        )}
        <span>{children}</span>
      </span>
    </button>
  )
}