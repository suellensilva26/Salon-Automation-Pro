"use client"
import React from 'react'

type Props = {
  appointmentId: string
  children: React.ReactNode
  onReschedule: (newDateTimeISO: string) => void
}

// Handler simples usando HTML5 drag & drop, onde o drop fornece novo horário ISO
export default function DragDropHandler({ appointmentId, children, onReschedule }: Props) {
  const draggableProps = {
    draggable: true,
    onDragStart: (e: React.DragEvent) => {
      e.dataTransfer.setData('text/plain', appointmentId)
    }
  }
  return (
    <div {...draggableProps}>
      {children}
    </div>
  )
}