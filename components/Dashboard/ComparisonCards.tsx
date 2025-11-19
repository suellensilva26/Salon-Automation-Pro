"use client"
import React from 'react'

type ComparisonData = {
  hoje_vs_ontem?: { receita: number; deltaPercent: number; agendamentos?: number; confirmacaoPercent?: number; trend?: 'up'|'down'|'flat' }
  semana_vs_passada?: { receita: number; deltaPercent: number; confirmacaoPercent?: number; trend?: 'up'|'down'|'flat' }
}

const arrow = (t: 'up'|'down'|'flat') => t === 'up' ? '↑' : t === 'down' ? '↓' : '→'

export default function ComparisonCards({ comparisonData }: { comparisonData: ComparisonData }) {
  const hoje = comparisonData.hoje_vs_ontem || { receita: 0, deltaPercent: 0, agendamentos: 0, confirmacaoPercent: 0, trend: 'flat' }
  const semana = comparisonData.semana_vs_passada || { receita: 0, deltaPercent: 0, confirmacaoPercent: 0, trend: 'flat' }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="border rounded-lg p-4 shadow-sm">
        <h3 className="font-semibold">Hoje vs Ontem</h3>
        <p className="mt-2 text-slate-700">Receita: +R$ {hoje.receita.toFixed(2)} (+{hoje.deltaPercent.toFixed(1)}%) {arrow(hoje.trend || 'flat')}</p>
        <p className="text-slate-700">Agendamentos: +{hoje.agendamentos} (+{hoje.deltaPercent.toFixed(1)}%)</p>
        <p className="text-slate-700">Confirmações: +{hoje.confirmacaoPercent.toFixed(1)}%</p>
      </div>
      <div className="border rounded-lg p-4 shadow-sm">
        <h3 className="font-semibold">Essa semana vs Semana passada</h3>
        <p className="mt-2 text-slate-700">Receita: +R$ {semana.receita.toFixed(2)} (+{semana.deltaPercent.toFixed(1)}%) {arrow(semana.trend || 'flat')}</p>
        <p className="text-slate-700">Taxa confirmação: +{semana.confirmacaoPercent.toFixed(1)}%</p>
      </div>
    </div>
  )
}