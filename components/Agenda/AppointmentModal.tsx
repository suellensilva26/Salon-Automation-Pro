"use client"
import React from 'react'

type Appointment = {
  id: string
  data_hora: string
  cliente?: string
  servico?: string
  staff?: string
  status: 'scheduled' | 'confirmed_whatsapp' | 'completed' | 'no_show' | 'cancelled'
  valor?: number
  observacoes?: string
}

type Props = {
  appointment: Appointment | null
  onUpdate: (patch: Partial<Appointment>) => void
  onClose: () => void
}

export default function AppointmentModal({ appointment, onUpdate, onClose }: Props) {
  if (!appointment) return null
  const a = appointment
  const update = async (patch: Partial<Appointment>) => {
    try {
      const res = await fetch(`/api/appointments/${a.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch)
      })
      if (!res.ok) throw new Error('Falha ao atualizar')
      onUpdate(patch)
    } catch (e) {
      alert((e as Error).message)
    }
  }
  const sendWhatsApp = async (tipo: string) => {
    try {
      const res = await fetch(`/api/appointments/${a.id}/send-whatsapp`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tipo }) })
      if (!res.ok) throw new Error('Falha ao enviar WhatsApp')
      alert('Mensagem enfileirada')
    } catch (e) {
      alert((e as Error).message)
    }
  }
  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-xl p-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Detalhes do Agendamento</h3>
          <button onClick={onClose} className="text-slate-600">Fechar</button>
        </div>
        <div className="mt-3 space-y-2 text-slate-700">
          <p><strong>Cliente:</strong> {a.cliente || 'Cliente'}</p>
          <p><strong>Serviço:</strong> {a.servico || 'Serviço'} · <strong>Profissional:</strong> {a.staff || 'Profissional'}</p>
          <p><strong>Horário:</strong> {new Date(a.data_hora).toLocaleString('pt-BR')}</p>
          <p><strong>Status:</strong> {a.status}</p>
          <p><strong>Valor:</strong> {a.valor ? `R$ ${a.valor.toFixed(2)}` : '-'}</p>
          <p><strong>Observações:</strong> {a.observacoes || '-'}</p>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button className="px-3 py-2 rounded bg-emerald-600 text-white" onClick={()=>sendWhatsApp('confirmacao')}>Enviar WhatsApp</button>
          <button className="px-3 py-2 rounded bg-indigo-600 text-white" onClick={()=>update({ status: 'confirmed_whatsapp' })}>Confirmar Manualmente</button>
          <button className="px-3 py-2 rounded bg-slate-100" onClick={()=>alert('Abrir picker')}>Remarcar</button>
          <button className="px-3 py-2 rounded bg-rose-600 text-white" onClick={()=>update({ status: 'cancelled' })}>Cancelar</button>
          <button className="px-3 py-2 rounded bg-emerald-700 text-white" onClick={()=>update({ status: 'completed' })}>Marcar como Completado</button>
          <button className="px-3 py-2 rounded bg-rose-700 text-white" onClick={()=>update({ status: 'no_show' })}>Marcar como Não Compareceu</button>
          <button className="px-3 py-2 rounded bg-slate-200" onClick={()=>alert('Editar')}>Editar</button>
        </div>
      </div>
    </div>
  )
}