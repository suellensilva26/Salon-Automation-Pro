"use client"

import React from 'react'
import clsx from 'clsx'

type Props = {
  dateLabel: string
  timeLabel: string
  priceLabel: string
  statusLabel?: string
  selected?: boolean
  disabled?: boolean
  className?: string
  onClick?: () => void
}

export default function AvailableSlotCard({
  dateLabel,
  timeLabel,
  priceLabel,
  statusLabel = '✓ Disponível',
  selected = false,
  disabled = false,
  className = '',
  onClick
}: Props) {
  const base = 'min-h-20 rounded-xl p-4 transition-all duration-[250ms] ease-out'
  const notSelected = 'bg-gradient-to-r from-[#FFF5F9] to-[#F0E6FF] border-2 border-[#FFE0ED] text-[#1A1A1A] shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:from-[#FFE0ED] hover:to-[#F0E6FF] hover:shadow-[0_4px_16px_rgba(255,107,157,0.15)] hover:-translate-y-[2px]'
  const isSelected = 'bg-gradient-to-r from-[#FF6B9D] to-[#C740A8] text-white border-2 border-[#C740A8] shadow-[0_4px_16px_rgba(199,64,168,0.3)] scale-[1.02]'
  const isDisabled = 'bg-[#F5F5F5] text-[#999999] border-2 border-[#E0E0E0] cursor-not-allowed opacity-60'

  return (
    <button
      type="button"
      onClick={disabled ? undefined : onClick}
      aria-pressed={selected}
      className={clsx(base, disabled ? isDisabled : selected ? isSelected : notSelected, className, !disabled && 'cursor-pointer')}
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="type-h3 mb-1">{dateLabel}</div>
          <div className="type-body">{timeLabel}</div>
          <div className="type-body">{priceLabel}</div>
        </div>
        <div className={clsx('type-small', selected ? 'text-white' : 'text-[#666666]')}>{statusLabel}</div>
      </div>
    </button>
  )
}