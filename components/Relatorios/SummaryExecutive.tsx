"use client"
import { useEffect, useState } from 'react'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'

type Summary = {
  period: { start: string; end: string }
  kpis: { total_agendamentos: number; taxa_confirmacao: number; taxa_no_show: number; receita_total: number }
  comparisons: { total_agendamentos_pct: number; receita_total_pct: number }
  impact: { reducao_no_show: string; aumento_confirmacoes: string; ticket_medio: string; impacto_total_estimado: number }
  admin_time: { before: string; after: string; freed: string }
  note: string
}

export default function SummaryExecutive({ period }: { period: string }) {
  const [data, setData] = useState<Summary | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetch(`/api/reports/summary?period=${period}`).then(r=>r.json()).then(setData)
  }, [period])

  async function exportPdf() {
    setLoading(true)
    const res = await fetch('/api/reports/export-pdf', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ report_type: 'executivo', period }) })
    const json = await res.json()
    if (json?.pdf_url) {
      const a = document.createElement('a')
      a.href = json.pdf_url
      a.download = `relatorio-${period}.pdf`
      a.click()
    }
    setLoading(false)
  }

  if (!data) return <Card>Carregando resumo...</Card>

  const statusConfirm = data.kpis.taxa_confirmacao >= 85 ? '✅ ACIMA DA META' : '⚠️ ABAIXO DA META'
  const statusNoShow = data.kpis.taxa_no_show <= 5 ? '✅ ABAIXO DA META' : '⚠️ ACIMA DA META'

  return (
    <Card>
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Resumo Executivo</h2>
        <Button onClick={exportPdf} disabled={loading}>Exportar PDF</Button>
      </div>
      <p className="mt-1 text-sm text-gray-600">Período: {new Date(data.period.start).toLocaleDateString()} → {new Date(data.period.end).toLocaleDateString()}</p>
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card><div><div className="text-sm text-gray-600">Total de Agendamentos</div><div className="mt-1 text-2xl font-semibold">{data.kpis.total_agendamentos}</div><div className="text-xs text-gray-500">{data.comparisons.total_agendamentos_pct >= 0 ? '+' : ''}{data.comparisons.total_agendamentos_pct}% vs período anterior</div></div></Card>
        <Card><div><div className="text-sm text-gray-600">Taxa de Confirmação</div><div className="mt-1 text-2xl font-semibold">{data.kpis.taxa_confirmacao}%</div><div className="text-xs">{statusConfirm}</div></div></Card>
        <Card><div><div className="text-sm text-gray-600">Taxa de No-Show</div><div className="mt-1 text-2xl font-semibold">{data.kpis.taxa_no_show}%</div><div className="text-xs">{statusNoShow}</div></div></Card>
        <Card><div><div className="text-sm text-gray-600">Receita Total</div><div className="mt-1 text-2xl font-semibold">R$ {data.kpis.receita_total.toFixed(2)}</div><div className="text-xs text-gray-500">{data.comparisons.receita_total_pct >= 0 ? '+' : ''}{data.comparisons.receita_total_pct}% vs período anterior</div></div></Card>
      </div>
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <div className="text-sm text-gray-600">Impacto do App</div>
          <ul className="mt-2 text-sm">
            <li>Redução de no-show: {data.impact.reducao_no_show}</li>
            <li>Aumento em confirmações: {data.impact.aumento_confirmacoes}</li>
            <li>Ticket médio: {data.impact.ticket_medio}</li>
            <li className="font-semibold">💰 Impacto total estimado: R$ {data.impact.impacto_total_estimado}</li>
          </ul>
        </Card>
        <Card>
          <div className="text-sm text-gray-600">Tempo em Admin</div>
          <ul className="mt-2 text-sm">
            <li>Antes: {data.admin_time.before}</li>
            <li>Depois: {data.admin_time.after}</li>
            <li className="font-semibold">Tempo liberado: {data.admin_time.freed}</li>
          </ul>
        </Card>
      </div>
      <p className="mt-4 text-sm">Nota final: {data.note}</p>
    </Card>
  )
}