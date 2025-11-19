"use client"
import { useState } from 'react'
import SummaryExecutive from '@/components/Relatorios/SummaryExecutive'
import NoShowAnalysis from '@/components/Relatorios/NoShowAnalysis'
import RevenueAnalysis from '@/components/Relatorios/RevenueAnalysis'
import ClientsAnalysis from '@/components/Relatorios/ClientsAnalysis'
import AutomationImpact from '@/components/Relatorios/AutomationImpact'
import Button from '@/components/ui/Button'

export default function RelatoriosPage() {
  const [period, setPeriod] = useState<'month' | '7d' | '90d'>('month')
  return (
    <div className="space-y-6 p-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Relatórios e Insights</h1>
        <div className="flex gap-2">
          <Button variant={period==='month'?'primary':'secondary'} onClick={()=>setPeriod('month')}>Mês</Button>
          <Button variant={period==='7d'?'primary':'secondary'} onClick={()=>setPeriod('7d')}>7 dias</Button>
          <Button variant={period==='90d'?'primary':'secondary'} onClick={()=>setPeriod('90d')}>90 dias</Button>
        </div>
      </div>
      <SummaryExecutive period={period} />
      <AutomationImpact />
      <NoShowAnalysis period={period} />
      <RevenueAnalysis period={period} />
      <ClientsAnalysis period={period} />
    </div>
  )
}