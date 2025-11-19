"use client"
import { useEffect, useState } from 'react'
import Card from '@/components/ui/Card'

type Data = { total: number; percentage: number; by_time: Record<string, number>; by_service: Record<string, number>; at_risk_clients: { client_id: string; count: number }[] }

export default function NoShowAnalysis({ period }: { period: string }) {
  const [data, setData] = useState<Data | null>(null)
  useEffect(()=>{ fetch(`/api/reports/no-show?period=${period}`).then(r=>r.json()).then(setData) },[period])
  if (!data) return <Card>Carregando no-show...</Card>
  return (
    <Card>
      <h3 className="text-lg font-semibold">Análise de No-Show</h3>
      <p className="text-sm text-gray-600">Total: {data.total} • Percentual: {data.percentage}%</p>
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <div className="text-sm font-medium">Por horário</div>
          <ul className="mt-2 text-sm">
            {Object.entries(data.by_time).map(([h,c])=> (<li key={h}>{h}: {c}</li>))}
          </ul>
        </Card>
        <Card>
          <div className="text-sm font-medium">Por serviço</div>
          <ul className="mt-2 text-sm">
            {Object.entries(data.by_service).map(([s,c])=> (<li key={s}>{s}: {c}</li>))}
          </ul>
        </Card>
      </div>
      <div className="mt-4">
        <div className="text-sm font-medium">Top clientes faltosas</div>
        <ul className="mt-2 text-sm">
          {data.at_risk_clients.map(c=> (<li key={c.client_id}>{c.client_id}: {c.count} faltas</li>))}
        </ul>
        <p className="mt-2 text-sm">Recomendação: Aumentar lembretes para horários de pico.</p>
      </div>
    </Card>
  )
}