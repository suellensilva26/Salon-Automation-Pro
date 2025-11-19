"use client"
import { useEffect, useState } from 'react'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'

type ClientRow = {
  id: string
  nome: string
  telefone: string
  status: 'Regular' | 'Em Risco' | 'VIP'
}

export default function RiskClients() {
  const [items, setItems] = useState<ClientRow[]>([])
  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/clients?filter=em_risco&page=1', { signal: controller.signal })
      .then(r => r.json())
      .then(d => setItems(d.items || []))
      .catch(() => {})
    return () => controller.abort()
  }, [])

  const sendFollowUp = async (id: string) => {
    await fetch(`/api/clients/${id}/send-message`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tipo: 'followup_1d' }) })
    alert('Follow-up enviado')
  }

  const sendReengagement = async (id: string) => {
    await fetch(`/api/clients/${id}/send-message`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tipo: 'reengagement_14d' }) })
    alert('Re-engagement enviado')
  }

  return (
    <Card>
      <div className="mb-2 text-lg font-semibold">Clientes em Risco</div>
      <div className="text-sm text-gray-600">Critérios: 30+ dias sem visita, 2+ no-shows, último cancelado.</div>
      <ul className="mt-3 space-y-2">
        {items.map(c => (
          <li key={c.id} className="flex items-center justify-between">
            <div>
              <div className="font-medium">{c.nome}</div>
              <div className="text-sm text-gray-500">{c.telefone}</div>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => sendFollowUp(c.id)}>Enviar follow-up (30d)</Button>
              <Button onClick={() => sendReengagement(c.id)}>Re-engagement (45-60d)</Button>
            </div>
          </li>
        ))}
        {items.length === 0 && <li className="text-sm text-gray-500">Nenhum cliente em risco</li>}
      </ul>
    </Card>
  )
}