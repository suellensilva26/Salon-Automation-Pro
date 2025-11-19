"use client"
import { useEffect, useState } from 'react'
import Card from '@/components/ui/Card'

type Data = { messages_sent: number; confirmation_rate: number; recovery_revenue: number }

export default function AutomationImpact() {
  const [data, setData] = useState<Data | null>(null)
  useEffect(()=>{ fetch('/api/reports/automation-impact').then(r=>r.json()).then(setData) },[])
  if (!data) return <Card>Carregando impacto...</Card>
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <Card><div><div className="text-sm text-gray-600">Mensagens enviadas</div><div className="mt-1 text-2xl font-semibold">{data.messages_sent}</div></div></Card>
      <Card><div><div className="text-sm text-gray-600">Taxa de confirmação</div><div className="mt-1 text-2xl font-semibold">{data.confirmation_rate}%</div></div></Card>
      <Card><div><div className="text-sm text-gray-600">Receita recuperada (estimada)</div><div className="mt-1 text-2xl font-semibold">R$ {data.recovery_revenue}</div></div></Card>
    </div>
  )
}