"use client"
import { currencyBRL } from '@/lib/utils'
import clsx from 'clsx'

type KPIData = {
  total_agendamentos: number
  confirmados: number
  nao_compareceu: number
  cancelados: number
  receita: string
  taxa_confirmacao?: string
  taxa_nao_comparecimento?: string
  ocupacao?: number
  receita_potencial?: number
  trending_confirmacao?: 'up' | 'down' | 'flat'
  trending_noshow?: 'up' | 'down' | 'flat'
}

export default function KPICards({ data }: { data: KPIData }) {
  const total = data.total_agendamentos || 0
  const confirmados = data.confirmados || 0
  const naoShow = data.nao_compareceu || 0
  const ocupacao = data.ocupacao ?? (total ? Math.round((confirmados / total) * 100) : 0)
  const receitaNum = parseFloat(data.receita || '0')
  const receitaPotencial = data.receita_potencial ?? receitaNum
  const taxaConfirmacao = data.taxa_confirmacao ? parseFloat(data.taxa_confirmacao) : (total ? (confirmados / total) * 100 : 0)
  const taxaNoShow = data.taxa_nao_comparecimento ? parseFloat(data.taxa_nao_comparecimento) : (total ? (naoShow / total) * 100 : 0)

  function colorConfirmacao(v: number) {
    if (v > 85) return 'bg-emerald-50 border-emerald-200 text-emerald-900'
    if (v >= 60) return 'bg-amber-50 border-amber-200 text-amber-900'
    return 'bg-rose-50 border-rose-200 text-rose-900'
  }
  function colorNoShow(v: number) {
    if (v < 5) return 'bg-emerald-50 border-emerald-200 text-emerald-900'
    if (v <= 10) return 'bg-amber-50 border-amber-200 text-amber-900'
    return 'bg-rose-50 border-rose-200 text-rose-900'
  }

  const arrow = (t: 'up'|'down'|'flat') => t === 'up' ? '↑' : t === 'down' ? '↓' : '→'

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
      {/* Taxa de Confirmação */}
      <div className={clsx('border rounded-lg p-4 shadow-sm', colorConfirmacao(taxaConfirmacao))}>
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Taxa de Confirmação</h3>
          <span className="text-sm">Meta: &gt;85%</span>
        </div>
        <div className="mt-2 text-3xl font-bold">
          {Math.round(taxaConfirmacao)}%
          <span className="ml-2 text-sm">{arrow(data.trending_confirmacao || 'flat')}</span>
        </div>
        <button className="mt-3 inline-flex items-center px-3 py-2 rounded bg-indigo-600 text-white text-sm hover:bg-indigo-700">Enviar Lembretes Agora</button>
      </div>

      {/* Taxa de No-Show */}
      <div className={clsx('border rounded-lg p-4 shadow-sm', colorNoShow(taxaNoShow))}>
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Taxa de No-Show</h3>
          <span className="text-sm">Meta: &lt;5%</span>
        </div>
        <div className="mt-2 text-3xl font-bold">
          {Math.round(taxaNoShow)}%
          <span className="ml-2 text-sm">{arrow(data.trending_noshow || 'flat')}</span>
        </div>
      </div>

      {/* Receita Hoje */}
      <div className="border rounded-lg p-4 shadow-sm">
        <h3 className="font-semibold">Receita HOJE</h3>
        <div className="mt-2 text-3xl font-bold">{currencyBRL(receitaNum)}</div>
        {receitaPotencial > receitaNum && (
          <div className="text-sm text-slate-600">Se confirmar todos pendentes: +{currencyBRL(receitaPotencial - receitaNum)}</div>
        )}
      </div>

      {/* Ocupação de Horários */}
      <div className="border rounded-lg p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Ocupação de Horários</h3>
          <span className="text-sm">Meta: &gt;90%</span>
        </div>
        <div className="mt-2 text-3xl font-bold">{ocupacao}%</div>
        <a href="/agenda" className="mt-3 inline-block text-indigo-600 hover:underline text-sm">Ver Agenda</a>
      </div>
    </div>
  )
}