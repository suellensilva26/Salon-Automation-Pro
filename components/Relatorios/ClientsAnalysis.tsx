"use client"
import { useEffect, useState } from 'react'
import Card from '@/components/ui/Card'

type Data = { total: number; new: number; returning_rate: number; vips: { client_id: string; total: number }[]; at_risk: { client_id: string; nome: string }[] }

export default function ClientsAnalysis({ period }: { period: string }) {
  const [data, setData] = useState<Data | null>(null)
  useEffect(()=>{ fetch(`/api/reports/clients?period=${period}`).then(r=>r.json()).then(setData) },[period])
  if (!data) return <Card>Carregando clientes...</Card>
  return (
    <Card>
      <h3 className="text-lg font-semibold">Análise de Clientes</h3>
      <p className="text-sm text-gray-600">Total únicos: {data.total} • Novos: {data.new} • Retorno: {data.returning_rate}%</p>
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <div className="text-sm font-medium">VIPs (Top 10)</div>
          <ul className="mt-2 text-sm">
            {data.vips.map(v=> (<li key={v.client_id}>{v.client_id}: R$ {v.total.toFixed(2)}</li>))}
          </ul>
        </Card>
        <Card>
          <div className="text-sm font-medium">Clientes em risco</div>
          <ul className="mt-2 text-sm">
            {data.at_risk.map(c=> (<li key={c.client_id}>{c.nome} ({c.client_id})</li>))}
          </ul>
          <p className="mt-2 text-sm">Recomendação: Enviar mensagem pessoal para 5 clientes em risco.</p>
        </Card>
      </div>
    </Card>
  )
}