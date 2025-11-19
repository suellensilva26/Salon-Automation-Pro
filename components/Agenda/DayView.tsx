"use client"
import React, { useMemo } from 'react'
import DragDropHandler from './DragDropHandler'

type Appointment = {
  id: string
  data_hora: string
  cliente?: string
  servico?: string
  staff?: string
  status: 'scheduled' | 'confirmed_whatsapp' | 'completed' | 'no_show' | 'cancelled'
}

type Props = {
  date: string // YYYY-MM-DD
  appointments: Appointment[]
  onOpen: (a: Appointment) => void
  onReschedule: (id: string, newISO: string) => void
}

export default function DayView({ date, appointments, onOpen, onReschedule }: Props) {
  const startHour = 8
  const endHour = 20
  const slots = useMemo(() => {
    const arr: { iso: string; label: string }[] = []
    for (let h = startHour; h <= endHour; h++) {
      for (let m of [0,30]) {
        const iso = `${date}T${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:00`
        const label = `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`
        arr.push({ iso, label })
      }
    }
    return arr
  }, [date])

  const bySlot = useMemo(() => {
    const map = new Map<string, Appointment[]>()
    slots.forEach(s => map.set(s.iso, []))
    appointments.forEach(a => {
      const key = new Date(a.data_hora).toISOString().slice(0,19)
      if (map.has(key)) map.get(key)!.push(a)
    })
    return map
  }, [appointments, slots])

  const colorFor = (status: Appointment['status']) => {
    switch (status) {
      case 'confirmed_whatsapp': return 'bg-emerald-100 border-emerald-300'
      case 'scheduled': return 'bg-amber-100 border-amber-300'
      case 'no_show': return 'bg-rose-100 border-rose-300'
      case 'cancelled': return 'bg-slate-200 border-slate-300'
      default: return 'bg-slate-100 border-slate-200'
    }
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Grade horária */}
      <div className="md:col-span-2 border rounded-lg p-2">
        <div className="grid grid-cols-1">
          {slots.map((s) => (
            <div key={s.iso}
                 className="border-b py-2 min-h-[44px]"
                 onDragOver={(e)=>e.preventDefault()}
                 onDrop={(e)=>{
                   const id = e.dataTransfer.getData('text/plain')
                   onReschedule(id, s.iso)
                 }}>
              <div className="text-xs text-slate-500 mb-1">{s.label}</div>
              <div className="flex flex-wrap gap-2">
                {(bySlot.get(s.iso) || []).map(a => (
                  <DragDropHandler key={a.id} appointmentId={a.id} onReschedule={(newISO)=>onReschedule(a.id,newISO)}>
                    <button onClick={()=>onOpen(a)}
                            className={`px-2 py-1 border rounded text-sm ${colorFor(a.status)} hover:opacity-90`}>
                      {a.cliente || 'Cliente'} · {a.servico || 'Serviço'} · {a.staff || 'Profissional'}
                    </button>
                  </DragDropHandler>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Painel lateral: próximos 5 do dia */}
      <div className="border rounded-lg p-2">
        <h3 className="font-semibold mb-2">Próximos 5</h3>
        <ul className="space-y-2">
          {appointments.slice(0,5).map(a => (
            <li key={a.id} className="flex items-center justify-between">
              <span className="text-slate-700">{new Date(a.data_hora).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})} · {a.cliente || 'Cliente'}</span>
              <button className="text-indigo-600 text-sm" onClick={()=>onOpen(a)}>Detalhes</button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}