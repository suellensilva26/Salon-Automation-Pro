"use client"

import React, { useState } from 'react'
import AvailableSlotCard from '@/components/Agenda/AvailableSlotCard'
import Button from '@/components/ui/Button'

export default function PageSelecaoHorarios() {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const slots = [
    { date: '📅 20 Nov', time: '⏰ 10:00 - 10:30', price: '💰 R$ 120,00' },
    { date: '📅 20 Nov', time: '⏰ 14:00 - 14:30', price: '💰 R$ 120,00' },
    { date: '📅 21 Nov', time: '⏰ 09:00 - 09:30', price: '💰 R$ 120,00' }
  ]

  return (
    <div className="min-h-[100vh] flex flex-col bg-backgroundPremium">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-white shadow-soft">
        <div className="mx-auto max-w-5xl px-4 py-4 flex items-center justify-between">
          <h1 className="type-h2">Escolher Horário</h1>
          <button className="type-small text-[#666666]">Back</button>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-4">
        <div className="mb-3 type-h3">Próximos Horários:</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5">
          {slots.map((s, idx) => (
            <AvailableSlotCard
              key={idx}
              dateLabel={s.date}
              timeLabel={s.time}
              priceLabel={s.price}
              selected={selectedIndex === idx}
              onClick={() => setSelectedIndex(idx)}
            />
          ))}
        </div>
      </main>

      {/* Sticky CTA Bottom */}
      <div className="sticky bottom-0 z-20 bg-white border-t border-[#F0F0F0]">
        <div className="mx-auto max-w-5xl px-4 py-4">
          <Button variant="cta" size="md" disabled={selectedIndex === null}>
            ✅ CONFIRMAR ESCOLHA
          </Button>
        </div>
      </div>
    </div>
  )
}