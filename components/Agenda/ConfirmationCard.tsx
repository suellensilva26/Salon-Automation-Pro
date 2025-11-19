"use client"

import React from 'react'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Icon from '@/components/ui/Icon'

type Props = {
  clientName: string
  serviceName: string
  datetimeLabel: string
  priceLabel: string
  onConfirm?: () => void
  onReschedule?: () => void
  onCancel?: () => void
}

export default function ConfirmationCard({
  clientName,
  serviceName,
  datetimeLabel,
  priceLabel,
  onConfirm,
  onReschedule,
  onCancel
}: Props) {
  return (
    <Card variant="primary" className="w-full max-w-[500px] animate-modalIn">
      <div className="mb-4 type-h2">Confirmação de Agendamento</div>
      <div className="space-y-3">
        <div className="flex items-center gap-2 type-body">
          <Icon name="person" size="md" />
          <span>{clientName}</span>
        </div>
        <div className="flex items-center gap-2 type-body">
          <Icon name="nails" size="md" />
          <span>{serviceName}</span>
        </div>
        <div className="flex items-center gap-2 type-body">
          <Icon name="calendar" size="md" />
          <span>{datetimeLabel}</span>
        </div>
        <div className="flex items-center gap-2 type-body">
          <Icon name="money" size="md" />
          <span>{priceLabel}</span>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-3">
        <Button variant="cta" size="md" onClick={onConfirm}>
          <span className="inline-flex items-center gap-2">
            <Icon name="check" size="sm" />
            CONFIRMAR AGENDAMENTO
          </span>
        </Button>
        <Button variant="secondary" size="md" onClick={onReschedule}>
          <span className="inline-flex items-center gap-2">
            <Icon name="reload" size="sm" />
            ESCOLHER OUTRO HORÁRIO
          </span>
        </Button>
        <Button variant="tertiary" size="sm" onClick={onCancel}>
          <span className="inline-flex items-center gap-2">
            <Icon name="x" size="sm" />
            CANCELAR
          </span>
        </Button>
      </div>

      <div className="mt-6 pt-4 border-t border-[#F0F0F0] type-small">
        <span className="inline-flex items-center gap-2">
          <Icon name="sparkle" size="sm" />
          Lembretes serão enviados 24h e 2h antes
        </span>
      </div>
    </Card>
  )
}