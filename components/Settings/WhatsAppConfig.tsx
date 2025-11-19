"use client"
import { useEffect, useState } from 'react'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'

export default function WhatsAppConfig() {
  const [status, setStatus] = useState<{ connected: boolean; phone_number?: string | null }>({ connected: false })
  const [token, setToken] = useState('')
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')

  const load = async () => {
    const res = await fetch('/api/settings/whatsapp')
    const data = await res.json()
    setStatus({ connected: !!data.connected, phone_number: data.phone_number })
  }
  useEffect(() => { load() }, [])

  const connect = async () => {
    setMessage('')
    const res = await fetch('/api/settings/whatsapp', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, phone_number: phone }),
    })
    if (res.ok) {
      setMessage('Conectado!')
      load()
    } else setMessage('Erro ao conectar')
  }

  const disconnect = async () => {
    setMessage('')
    const res = await fetch('/api/settings/whatsapp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'disconnect' }),
    })
    if (res.ok) { setMessage('Desconectado'); load() } else setMessage('Erro ao desconectar')
  }

  const test = async () => {
    const res = await fetch('/api/settings/whatsapp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'test' }),
    })
    const data = await res.json()
    setMessage(data.message || (data.ok ? '✅ Conectado com sucesso!' : '❌ Erro na conexão'))
  }

  return (
    <Card>
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Integração WhatsApp</h2>
        <div className="text-sm">
          Status: {status.connected ? 'Conectado' : 'Desconectado'} {status.phone_number ? `(${status.phone_number})` : ''}
        </div>
        {!status.connected && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input label="Token WhatsApp" value={token} onChange={(e) => setToken(e.target.value)} />
            <Input label="Número (+55...)" value={phone} onChange={(e) => setPhone(e.target.value)} />
            <a
              href="https://developers.facebook.com"
              target="_blank"
              className="text-sm text-blue-600 underline"
            >Conectar WhatsApp</a>
          </div>
        )}
        <div className="flex gap-2">
          {!status.connected ? (
            <Button onClick={connect}>Salvar e Conectar</Button>
          ) : (
            <Button variant="secondary" onClick={disconnect}>Desconectar</Button>
          )}
          <Button variant="outline" onClick={test}>Testar Conexão</Button>
          <div className="ml-auto text-sm">Webhook: https://seu-app.com/api/webhook/whatsapp</div>
        </div>
        {message && <div className="text-sm text-gray-700">{message}</div>}
      </div>
    </Card>
  )
}