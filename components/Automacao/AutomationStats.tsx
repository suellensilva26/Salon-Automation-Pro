"use client"
import { useEffect, useMemo, useState } from 'react'
import Card from '@/components/ui/Card'

type Log = { status: string; tipo: string; sent_at?: string }

export default function AutomationStats() {
  const [logs, setLogs] = useState<Log[]>([])
  useEffect(() => { fetch('/api/whatsapp/messages').then(r => r.json()).then(setLogs) }, [])

  const stats = useMemo(() => {
    const now = new Date()
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    const thisMonth = logs.filter(l => !l.sent_at || new Date(l.sent_at) >= monthStart)
    const sent = thisMonth.filter(l => l.status === 'sent').length
    const delivered = thisMonth.filter(l => l.status === 'delivered').length || sent // dev assume entregue
    const read = thisMonth.filter(l => l.status === 'read').length
    const confirmResponses = 0 // placeholder sem tracking de resposta
    const impact = confirmResponses * 50 // R$50 estimado por confirmação
    return {
      total: thisMonth.length,
      entrega: sent ? Math.round((delivered / sent) * 100) : 0,
      leitura: sent ? Math.round((read / sent) * 100) : 0,
      resposta: sent ? Math.round((confirmResponses / sent) * 100) : 0,
      impacto: impact
    }
  }, [logs])

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
      <Card><div><div className="text-sm text-gray-600">Total mensagens (mês)</div><div className="mt-1 text-2xl font-semibold">{stats.total}</div></div></Card>
      <Card><div><div className="text-sm text-gray-600">Taxa de entrega</div><div className="mt-1 text-2xl font-semibold">{stats.entrega}%</div></div></Card>
      <Card><div><div className="text-sm text-gray-600">Taxa de leitura</div><div className="mt-1 text-2xl font-semibold">{stats.leitura}%</div></div></Card>
      <Card><div><div className="text-sm text-gray-600">Impacto em receita</div><div className="mt-1 text-2xl font-semibold">R$ {stats.impacto}</div></div></Card>
    </div>
  )
}