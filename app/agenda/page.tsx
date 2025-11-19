"use client"
import React, { useEffect, useMemo, useState } from 'react'
import DayView from '@/components/Agenda/DayView'
import CalendarView from '@/components/Agenda/CalendarView'
import AppointmentModal from '@/components/Agenda/AppointmentModal'
import CreateAppointmentForm from '@/components/Agenda/CreateAppointmentForm'

type Appointment = {
  id: string
  data_hora: string
  cliente?: string
  servico?: string
  staff?: string
  status: 'scheduled' | 'confirmed_whatsapp' | 'completed' | 'no_show' | 'cancelled'
}

export default function AgendaPage() {
  const [view, setView] = useState<'dia'|'semana'|'mes'>('dia')
  const [date, setDate] = useState<string>(new Date().toISOString().slice(0,10))
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [selected, setSelected] = useState<Appointment|null>(null)
  const [creating, setCreating] = useState(false)

  const fetchAppointments = async () => {
    try {
      const res = await fetch(`/api/appointments?date=${date}`)
      if (!res.ok) throw new Error('Falha ao carregar agendamentos')
      const data = await res.json()
      setAppointments((data || []).map((a: any) => ({
        id: a.id,
        data_hora: a.data_hora,
        cliente: a.client_name || a.client_id,
        servico: a.servico,
        staff: a.staff_id,
        status: a.status
      })))
    } catch {
      // Fallback em dev sem auth
      setAppointments([
        { id: 'local-1', data_hora: `${date}T09:00:00`, cliente: 'Joana', servico: 'Corte', staff: 'Ana', status: 'confirmed_whatsapp' },
        { id: 'local-2', data_hora: `${date}T11:30:00`, cliente: 'Maria', servico: 'Coloração', staff: 'Bia', status: 'scheduled' }
      ])
    }
  }

  useEffect(() => { fetchAppointments() }, [date])

  const onReschedule = async (id: string, newISO: string) => {
    try {
      const res = await fetch(`/api/appointments/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data_hora: newISO }) })
      if (!res.ok) throw new Error('Falha ao remarcar')
      setAppointments(prev => prev.map(a => a.id===id ? { ...a, data_hora: newISO } : a))
    } catch (e) {
      // Atualização local mesmo sem backend
      setAppointments(prev => prev.map(a => a.id===id ? { ...a, data_hora: newISO } : a))
    }
  }

  const onToday = () => setDate(new Date().toISOString().slice(0,10))

  return (
    <div className="p-4 md:p-6 space-y-4">
      {/* Controles topo */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex gap-2">
          <button className={`px-3 py-1 rounded ${view==='dia'?'bg-indigo-600 text-white':'bg-slate-100'}`} onClick={()=>setView('dia')}>Dia</button>
          <button className={`px-3 py-1 rounded ${view==='semana'?'bg-indigo-600 text-white':'bg-slate-100'}`} onClick={()=>setView('semana')}>Semana</button>
          <button className={`px-3 py-1 rounded ${view==='mes'?'bg-indigo-600 text-white':'bg-slate-100'}`} onClick={()=>setView('mes')}>Mês</button>
        </div>
        <input type="date" className="border rounded p-2" value={date} onChange={e=>setDate(e.target.value)} />
        <button className="px-3 py-1 rounded bg-slate-200" onClick={onToday}>Hoje</button>
        <button className="ml-auto px-4 py-2 rounded bg-indigo-600 text-white" onClick={()=>setCreating(true)}>Novo Agendamento</button>
      </div>

      {/* Views */}
      {view !== 'dia' ? (
        <CalendarView view={view} date={date} appointments={appointments} onSelectDate={(d)=>{ setDate(d); setView('dia') }} />
      ) : (
        <DayView date={date} appointments={appointments} onOpen={setSelected} onReschedule={onReschedule} />
      )}

      {/* Modais */}
      {selected && (
        <AppointmentModal appointment={selected} onUpdate={(p)=>{ setAppointments(prev=>prev.map(a=>a.id===selected.id?{...a,...p}:a)); setSelected(a=>a && { ...a, ...p }) }} onClose={()=>setSelected(null)} />
      )}
      {creating && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50" onClick={()=>setCreating(false)}>
          <div onClick={e=>e.stopPropagation()}>
            <CreateAppointmentForm onSave={()=>{ setCreating(false); fetchAppointments() }} />
          </div>
        </div>
      )}
    </div>
  )
}