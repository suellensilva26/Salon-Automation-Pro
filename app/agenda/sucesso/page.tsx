"use client"

import React from 'react'
import Button from '@/components/ui/Button'
import Icon from '@/components/ui/Icon'

export default function PageSucesso() {
  return (
    <div className="min-h-[100vh] flex items-center justify-center bg-soft-gradient px-4">
      <div className="max-w-lg w-full animate-confirmationFlow text-center">
        <div className="mb-6">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-white shadow-soft">
            <div className="relative">
              <Icon name="check" size={32} className="animate-[bounce_600ms_var(--ease-premium)]" />
              <div className="absolute -top-3 -right-3">
                <Icon name="sparkle" size={20} color="#FF6B9D" />
              </div>
            </div>
          </div>
        </div>
        <h1 className="type-h1 mb-2">Agendamento Confirmado!</h1>
        <p className="type-body-lg mb-4">Seus detalhes foram salvos com sucesso.</p>
        <div className="type-body mb-6">
          João Silva<br />
          Manicure Premium<br />
          20 de Nov | 15:00 | R$ 120,00
        </div>
        <div className="flex items-center justify-center gap-2 mb-6">
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white shadow-soft type-small text-[#2ECC71]">
            <Icon name="clock" size={16} /> Amanhã, 15:00
          </span>
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white shadow-soft type-small text-[#2ECC71]">
            <Icon name="clock" size={16} /> Em 2 horas
          </span>
        </div>
        <div className="flex flex-col gap-3">
          <Button variant="cta">
            <span className="inline-flex items-center gap-2"><Icon name="sparkle" size={20} /> FINALIZAR</span>
          </Button>
          <Button variant="secondary">Dúvidas?</Button>
        </div>
      </div>
    </div>
  )
}