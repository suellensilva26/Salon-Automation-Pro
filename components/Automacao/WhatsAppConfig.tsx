"use client"
import { useEffect, useState } from 'react'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Card from '@/components/ui/Card'

type Config = {
  connected: boolean
  token?: string
  phone_number_id?: string
  phone_number?: string
}

export default function WhatsAppConfig() {
  const [config, setConfig] = useState<Config>({ connected: false })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string>('')

  async function load() {
    const res = await fetch('/api/whatsapp/config')
    const data = await res.json()
    setConfig(data)
  }

  useEffect(() => { load() }, [])

  async function save() {
    setLoading(true)
    const res = await fetch('/api/whatsapp/config', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(config)
    })
    const data = await res.json()
    setConfig(data)
    setLoading(false)
  }

  async function testConnection() {
    setLoading(true)
    const res = await fetch('/api/whatsapp/test-connection', { method: 'POST' })
    const data = await res.json()
    setMessage(data?.message || '')
    setLoading(false)
  }

  async function runCronNow() {
    setLoading(true)
    const res = await fetch('/api/cron/reminders', { method: 'POST' })
    const data = await res.json()
    setMessage(`Cron executado: 24h=${data.sent_24h}, 2h=${data.sent_2h}, FU=${data.sent_followup}, retries=${data.retried}`)
    setLoading(false)
  }

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Configuração WhatsApp Business</h3>
          <span className={config.connected ? 'text-green-600' : 'text-red-600'}>
            {config.connected ? 'Conectado' : 'Desconectado'}
          </span>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <Input label="Token" value={config.token || ''} onChange={e => setConfig(c => ({ ...c, token: e.target.value }))} />
          <Input label="Phone Number ID" value={config.phone_number_id || ''} onChange={e => setConfig(c => ({ ...c, phone_number_id: e.target.value }))} />
          <Input label="Número de teste (E.164)" value={config.phone_number || ''} onChange={e => setConfig(c => ({ ...c, phone_number: e.target.value }))} />
        </div>
        <div className="mt-4 flex gap-2">
          <a href="https://developers.facebook.com" target="_blank" rel="noreferrer">
            <Button variant="secondary">Conectar WhatsApp Business</Button>
          </a>
          <Button onClick={save} disabled={loading}>Salvar</Button>
          <Button variant="secondary" onClick={testConnection} disabled={loading}>Testar Conexão</Button>
          <Button variant="ghost" onClick={runCronNow} disabled={loading}>Executar cron agora</Button>
        </div>
        {message && <p className="mt-2 text-sm text-gray-700">{message}</p>}
      </Card>
    </div>
  )
}