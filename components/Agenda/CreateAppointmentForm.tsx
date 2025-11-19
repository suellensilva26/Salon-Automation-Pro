"use client"
import React, { useState } from 'react'

type Props = {
  onSave: () => void
}

export default function CreateAppointmentForm({ onSave }: Props) {
  const [clientId, setClientId] = useState('')
  const [servico, setServico] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [staffId, setStaffId] = useState('')
  const [valor, setValor] = useState('0')
  const [observacoes, setObservacoes] = useState('')

  const save = async () => {
    try {
      const iso = `${date}T${time}:00`
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ client_id: clientId, staff_id: staffId, data_hora: iso, servico, duracao_minutos: 30, valor: Number(valor), observacoes })
      })
      if (!res.ok) throw new Error('Falha ao criar agendamento')
      onSave()
    } catch (e) {
      alert((e as Error).message)
    }
  }

  return (
    <div className="bg-white rounded-lg w-full max-w-xl p-4">
      <h3 className="font-semibold mb-3">Novo Agendamento</h3>
      <div className="grid grid-cols-2 gap-2">
        <input className="border rounded p-2" placeholder="Cliente ID" value={clientId} onChange={e=>setClientId(e.target.value)} />
        <input className="border rounded p-2" placeholder="Profissional ID" value={staffId} onChange={e=>setStaffId(e.target.value)} />
        <input className="border rounded p-2 col-span-2" placeholder="Serviço" value={servico} onChange={e=>setServico(e.target.value)} />
        <input className="border rounded p-2" type="date" value={date} onChange={e=>setDate(e.target.value)} />
        <input className="border rounded p-2" type="time" value={time} onChange={e=>setTime(e.target.value)} />
        <input className="border rounded p-2" placeholder="Valor" value={valor} onChange={e=>setValor(e.target.value)} />
        <input className="border rounded p-2 col-span-2" placeholder="Observações" value={observacoes} onChange={e=>setObservacoes(e.target.value)} />
      </div>
      <div className="mt-3 flex justify-end gap-2">
        <button className="px-3 py-2 rounded bg-slate-200" onClick={()=>onSave()}>Fechar</button>
        <button className="px-3 py-2 rounded bg-indigo-600 text-white" onClick={save}>Salvar e Enviar Confirmação</button>
      </div>
    </div>
  )
}