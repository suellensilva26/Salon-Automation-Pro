"use client"
import React from 'react'

type Appointment = { id: string; data_hora: string; status: string }

type Props = {
  view: 'dia' | 'semana' | 'mes'
  date: string // YYYY-MM-DD
  appointments: Appointment[]
  onSelectDate: (date: string) => void
}

export default function CalendarView({ view, date, appointments, onSelectDate }: Props) {
  const d = new Date(date)
  const startOfWeek = new Date(d)
  startOfWeek.setDate(d.getDate() - ((d.getDay() + 6) % 7)) // Monday

  if (view === 'semana') {
    const days = Array.from({ length: 7 }).map((_, i) => {
      const day = new Date(startOfWeek)
      day.setDate(startOfWeek.getDate() + i)
      const iso = day.toISOString().slice(0,10)
      const count = appointments.filter(a => a.data_hora.startsWith(iso)).length
      return { iso, label: day.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit' }), count }
    })
    return (
      <div className="grid grid-cols-7 gap-2 border rounded-lg p-2">
        {days.map(d => (
          <button key={d.iso} className="border rounded p-3 text-left hover:bg-slate-50" onClick={()=>onSelectDate(d.iso)}>
            <div className="text-sm text-slate-600">{d.label}</div>
            <div className="text-slate-800 font-semibold">{d.count} agend.</div>
          </button>
        ))}
      </div>
    )
  }

  if (view === 'mes') {
    const first = new Date(d.getFullYear(), d.getMonth(), 1)
    const last = new Date(d.getFullYear(), d.getMonth() + 1, 0)
    const days = Array.from({ length: last.getDate() }).map((_, i) => {
      const day = new Date(d.getFullYear(), d.getMonth(), i + 1)
      const iso = day.toISOString().slice(0,10)
      const count = appointments.filter(a => a.data_hora.startsWith(iso)).length
      return { iso, label: String(i + 1), count }
    })
    return (
      <div className="grid grid-cols-7 gap-2 border rounded-lg p-2">
        {days.map(day => (
          <button key={day.iso} className="border rounded p-3 hover:bg-slate-50 text-left" onClick={()=>onSelectDate(day.iso)}>
            <div className="text-slate-700 font-semibold">{day.label}</div>
            <div className="text-xs text-slate-600">{day.count} agend.</div>
          </button>
        ))}
      </div>
    )
  }

  return null
}