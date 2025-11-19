"use client"
import { useEffect, useMemo, useState } from 'react'
import Card from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'

type Log = {
  id: string
  client_name?: string
  phone?: string
  tipo: string
  text: string
  status: string
  sent_at?: string
  appointment_id?: string
}

export default function MessageHistory() {
  const [logs, setLogs] = useState<Log[]>([])
  const [qTipo, setQTipo] = useState('')
  const [qStatus, setQStatus] = useState('')

  async function load() {
    const res = await fetch('/api/whatsapp/messages')
    const data = await res.json()
    setLogs(data)
  }
  useEffect(() => { load() }, [])

  const filtered = useMemo(() => {
    return logs.filter(l =>
      (qTipo ? l.tipo === qTipo : true) &&
      (qStatus ? l.status === qStatus : true)
    )
  }, [logs, qTipo, qStatus])

  async function resend(log: Log) {
    const res = await fetch('/api/whatsapp/send-message', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ client_id: log.phone ? undefined : undefined, tipo: log.tipo, appointment_id: log.appointment_id })
    })
    if (res.ok) load()
  }

  return (
    <Card>
      <div className="flex items-end gap-4">
        <Input label="Filtro tipo" value={qTipo} onChange={e => setQTipo(e.target.value)} />
        <Input label="Filtro status" value={qStatus} onChange={e => setQStatus(e.target.value)} />
        <Button variant="secondary" onClick={load}>Atualizar</Button>
      </div>
      <div className="mt-4 overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left">
              <th className="p-2">Data</th>
              <th className="p-2">Cliente</th>
              <th className="p-2">Tipo</th>
              <th className="p-2">Texto</th>
              <th className="p-2">Status</th>
              <th className="p-2">Ações</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(l => (
              <tr key={l.id} className="border-t">
                <td className="p-2">{l.sent_at ? new Date(l.sent_at).toLocaleString() : '-'}</td>
                <td className="p-2">{l.client_name || '-'}</td>
                <td className="p-2">{l.tipo}</td>
                <td className="p-2 max-w-[480px] truncate">{l.text}</td>
                <td className="p-2">{l.status}</td>
                <td className="p-2"><Button variant="ghost" onClick={() => resend(l)}>Reenviar</Button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}