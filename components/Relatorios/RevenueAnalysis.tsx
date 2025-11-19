"use client"
import { useEffect, useMemo, useState } from 'react'
import Card from '@/components/ui/Card'

type Data = { total: number; by_day: Record<string, number>; by_professional: Record<string, number>; by_service: Record<string, number> }

export default function RevenueAnalysis({ period }: { period: string }) {
  const [data, setData] = useState<Data | null>(null)
  useEffect(()=>{ fetch(`/api/reports/revenue?period=${period}`).then(r=>r.json()).then(setData) },[period])
  const days = useMemo(()=> data ? Object.entries(data.by_day) : [], [data])
  if (!data) return <Card>Carregando receita...</Card>
  return (
    <Card>
      <h3 className="text-lg font-semibold">Análise de Receita</h3>
      <p className="text-sm text-gray-600">Total: R$ {data.total.toFixed(2)}</p>
      <div className="mt-4">
        <div className="text-sm font-medium">Receita por dia</div>
        <div className="mt-2 flex items-end gap-2">
          {days.map(([d,v])=> (
            <div key={d} className="w-16">
              <div className="bg-blue-600" style={{ height: Math.max(6, Math.round(v/50)) }} />
              <div className="mt-1 text-xs text-gray-600">{d.slice(5)}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <div className="text-sm font-medium">Por profissional</div>
          <ul className="mt-2 text-sm">
            {Object.entries(data.by_professional).map(([p,v])=> (<li key={p}>{p}: R$ {v.toFixed(2)}</li>))}
          </ul>
        </Card>
        <Card>
          <div className="text-sm font-medium">Por serviço</div>
          <ul className="mt-2 text-sm">
            {Object.entries(data.by_service).map(([s,v])=> (<li key={s}>{s}: R$ {v.toFixed(2)}</li>))}
          </ul>
        </Card>
      </div>
    </Card>
  )
}