"use client"
import React, { useMemo, useState } from 'react'

type Appointment = {
  id: string
  data_hora: string
  cliente?: string
  servico?: string
  valor?: number
  status: 'scheduled' | 'confirmed_whatsapp' | 'completed' | 'no_show' | 'cancelled'
}

export default function UpcomingAppointments({ appointments }: { appointments: Appointment[] }) {
  const [tab, setTab] = useState<'confirmados' | 'aguardando' | 'alto_risco'>('confirmados')
  const groups = useMemo(() => {
    const confirmado = appointments.filter(a => a.status === 'confirmed_whatsapp')
    const aguardando = appointments.filter(a => a.status === 'scheduled')
    const risco = appointments.filter(a => a.status === 'no_show')
    return { confirmados: confirmado, aguardando, alto_risco: risco }
  }, [appointments])

  const current = tab === 'confirmados' ? groups.confirmados : tab === 'aguardando' ? groups.aguardando : groups.alto_risco

  return (
    <div className="border rounded-lg p-4 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold">Próximos Agendamentos (HOJE)</h3>
        <div className="flex gap-2">
          <button className={`px-3 py-1 rounded text-sm ${tab==='confirmados'?'bg-indigo-600 text-white':'bg-slate-100'}`} onClick={()=>setTab('confirmados')}>Confirmados</button>
          <button className={`px-3 py-1 rounded text-sm ${tab==='aguardando'?'bg-indigo-600 text-white':'bg-slate-100'}`} onClick={()=>setTab('aguardando')}>Aguardando</button>
          <button className={`px-3 py-1 rounded text-sm ${tab==='alto_risco'?'bg-indigo-600 text-white':'bg-slate-100'}`} onClick={()=>setTab('alto_risco')}>Alto Risco</button>
        </div>
      </div>
      {current.length === 0 ? (
        <p className="text-slate-600">Você não tem agendamentos hoje. <a href="/agenda" className="text-indigo-600 hover:underline">Criar novo</a></p>
      ) : (
        <ul className="divide-y">
          {current.map(a => (
            <li key={a.id} className="py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-slate-700 font-medium">{new Date(a.data_hora).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}</span>
                <span className="text-slate-600">{a.cliente || 'Cliente'}</span>
                <span className="text-slate-600">{a.servico || 'Serviço'}</span>
                <span className="text-slate-800 font-semibold">{a.valor ? `R$ ${a.valor.toFixed(2)}` : ''}</span>
                {a.status === 'confirmed_whatsapp' && <span title="Confirmado" className="text-emerald-600">✅</span>}
                {a.status === 'scheduled' && <span title="Aguardando" className="text-amber-600">⚠️</span>}
                {a.status === 'no_show' && <span title="Alto risco" className="text-rose-600">🔴</span>}
              </div>
              <div className="flex gap-2">
                <button className="px-3 py-1 text-sm rounded bg-slate-100 hover:bg-slate-200">Enviar Lembrete</button>
                <button className="px-3 py-1 text-sm rounded bg-emerald-600 text-white">Confirmar</button>
                <button className="px-3 py-1 text-sm rounded bg-rose-600 text-white">Cancelar</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}