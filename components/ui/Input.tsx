import { InputHTMLAttributes } from 'react'
import { clsx } from 'clsx'

type Props = InputHTMLAttributes<HTMLInputElement> & { label?: string; error?: string; helperText?: string; status?: 'default' | 'error' | 'success' }

export default function Input({ label, error, helperText, status = 'default', className, disabled, ...props }: Props) {
  return (
    <label className="block">
      {label && <span className="mb-1 block type-small">{label}</span>}
      <input
        className={clsx(
          'w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none placeholder:text-[#A3A3A3] transition',
          disabled ? 'bg-[#F5F5F5] text-[#999999] cursor-not-allowed' : 'border-[#E6E6E6]',
          status === 'error' && 'border-[#FF5252] text-[#C41818]',
          status === 'success' && 'border-[#2ECC71]',
          !disabled && 'focus:ring-[3px] focus:ring-offset-2 focus:ring-[rgba(255,107,157,0.3)] focus:border-[#FF6B9D]',
          className
        )}
        disabled={disabled}
        {...props}
      />
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
      {helperText && !error && <span className="mt-1 block type-small">{helperText}</span>}
    </label>
  )
}