"use client"
import { useEffect, useMemo, useState } from 'react'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'

type ClientRow = {
  id: string
  nome: string
  telefone: string
  total_gasto: string
  status: 'Regular' | 'Em Risco' | 'VIP'
}

export default function VIPClients() {
  const [items, setItems] = useState<ClientRow[]>([])
  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/clients?filter=vip&page=1', { signal: controller.signal })
      .then(r => r.json())
      .then(d => setItems(d.items || []))
      .catch(() => {})
    return () => controller.abort()
  }, [])

  const totalVipSpent = useMemo(() => items.reduce((sum, c) => sum + Number(c.total_gasto || 0), 0), [items])

  const sendPersonalizedMessage = async () => {
    for (const c of items) {
      await fetch(`/api/clients/${c.id}/send-message`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tipo: 'manual', template: 'Oi [Cliente], obrigado por ser VIP! Você tem 10% de desconto este mês.', variables: { Cliente: c.nome } }) })
    }
    alert('Mensagem enviada para VIPs')
  }

  return (
    <Card>
      <div className="mb-2 text-lg font-semibold">VIPs</div>
      <div className="text-sm text-gray-600">Critério: Top 20% em faturamento. Benefícios: desconto 10%, prioridade, atendimento preferencial, brindes.</div>
      <div className="mt-2 text-sm">Total gasto VIPs: R$ {totalVipSpent.toFixed(2)}</div>
      <div className="mt-1 text-sm">Contribuição % da receita (estimada): {(items.length ? 60 : 0).toFixed(1)}%</div>
      <div className="mt-3">
        <Button onClick={sendPersonalizedMessage}>Enviar mensagem personalizada</Button>
      </div>
      <ul className="mt-4 space-y-2">
        {items.map(c => (
          <li key={c.id} className="flex items-center justify-between">
            <div>
              <div className="font-medium">{c.nome}</div>
              <div className="text-sm text-gray-500">R$ {Number(c.total_gasto).toFixed(2)} — {c.telefone}</div>
            </div>
            <span className="rounded bg-yellow-100 px-2 py-1 text-yellow-700">VIP</span>
          </li>
        ))}
        {items.length === 0 && <li className="text-sm text-gray-500">Nenhum cliente VIP</li>}
      </ul>
    </Card>
  )
}