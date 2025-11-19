"use client"
import { useEffect, useState } from 'react'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'

export default function GoogleCalendarConfig() {
  const [status, setStatus] = useState<{ connected: boolean; email?: string | null; calendar_id?: string | null; auto_sync?: boolean }>({ connected: false })
  const [email, setEmail] = useState('')
  const [calendarId, setCalendarId] = useState('')
  const [message, setMessage] = useState('')

  const load = async () => {
    const res = await fetch('/api/settings/google-calendar')
    const data = await res.json()
    setStatus(data)
  }
  useEffect(() => { load() }, [])

  const connect = async () => {
    setMessage('')
    const res = await fetch('/api/settings/google-calendar', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, calendar_id: calendarId }),
    })
    if (res.ok) { setMessage('Conectado'); load() } else setMessage('Erro ao conectar')
  }

  const disconnect = async () => {
    setMessage('')
    // simples: resetar estado client-side
    setStatus({ connected: false, email: null, calendar_id: null, auto_sync: false })
    setMessage('Desconectado (stub)')
  }

  const syncNow = async () => {
    const res = await fetch('/api/settings/google-calendar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'sync' }),
    })
    const data = await res.json()
    setMessage(data.message || 'Sincronização executada')
  }

  const toggleAutoSync = async () => {
    const res = await fetch('/api/settings/google-calendar', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ auto_sync: !status.auto_sync }),
    })
    if (res.ok) load()
  }

  return (
    <Card>
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Integração Google Calendar</h2>
        <div className="text-sm">
          Status: {status.connected ? 'Conectado' : 'Desconectado'} {status.email ? `(${status.email})` : ''}
        </div>
        {!status.connected && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input label="Email do Google" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Input label="Calendário (ID)" value={calendarId} onChange={(e) => setCalendarId(e.target.value)} />
            <Button variant="secondary" onClick={() => window.open('https://accounts.google.com/o/oauth2/auth', '_blank')}>Conectar Google Calendar</Button>
          </div>
        )}
        <div className="flex gap-2">
          {!status.connected ? (
            <Button onClick={connect}>Salvar e Conectar</Button>
          ) : (
            <Button variant="secondary" onClick={disconnect}>Desconectar</Button>
          )}
          <Button variant="outline" onClick={syncNow}>Sincronizar Agora</Button>
          <label className="ml-auto flex items-center gap-2 text-sm">
            <input type="checkbox" checked={!!status.auto_sync} onChange={toggleAutoSync} />
            Sincronizar automaticamente
          </label>
        </div>
        {message && <div className="text-sm text-gray-700">{message}</div>}
      </div>
    </Card>
  )
}