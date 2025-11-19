import KPICards from '@/components/Dashboard/KPICards'
import RevenueChart from '@/components/Dashboard/RevenueChart'
import UpcomingAppointments from '@/components/Dashboard/UpcomingAppointments'
import SmartAlerts from '@/components/Dashboard/SmartAlerts'
import ComparisonCards from '@/components/Dashboard/ComparisonCards'

export const revalidate = 30

type TodayAnalytics = {
  total_agendamentos: number
  confirmados: number
  nao_compareceu: number
  cancelados: number
  receita: string
  ticket_medio?: string
  taxa_confirmacao?: string
  taxa_nao_comparecimento?: string
}

async function getData() {
  const base = process.env.NEXTAUTH_URL || 'http://localhost:3000'
  // Fallbacks para ambiente sem Supabase/NextAuth configurado
  let analytics: TodayAnalytics = {
    total_agendamentos: 8,
    confirmados: 6,
    nao_compareceu: 0,
    cancelados: 0,
    receita: '1500.00',
    taxa_confirmacao: '75',
    taxa_nao_comparecimento: '0'
  }
  let appointments: any[] = [
    { id: '1', data_hora: new Date().toISOString(), cliente: 'Joana', servico: 'Corte', valor: 120, status: 'confirmed_whatsapp' },
    { id: '2', data_hora: new Date().toISOString(), cliente: 'Maria', servico: 'Coloração', valor: 220, status: 'scheduled' }
  ]
  let chartData = [
    { label: 'Seg', real: 900, potencial: 1100, semanaAnterior: 800 },
    { label: 'Ter', real: 1200, potencial: 1300, semanaAnterior: 1000 },
    { label: 'Qua', real: 1500, potencial: 1650, semanaAnterior: 1400 },
    { label: 'Qui', real: 800, potencial: 950, semanaAnterior: 900 },
    { label: 'Sex', real: 1800, potencial: 1950, semanaAnterior: 1600 },
    { label: 'Sáb', real: 2000, potencial: 2200, semanaAnterior: 1900 },
    { label: 'Dom', real: 600, potencial: 700, semanaAnterior: 500 }
  ]

  try {
    const res = await fetch(`${base}/api/analytics`, { next: { revalidate } })
    if (res.ok) {
      const a = await res.json()
      analytics = a
    }
  } catch {}
  try {
    const res2 = await fetch(`${base}/api/appointments`, { next: { revalidate } })
    if (res2.ok) {
      appointments = await res2.json()
    }
  } catch {}

  return { analytics, appointments, chartData }
}

export default async function DashboardPage() {
  const { analytics, appointments, chartData } = await getData()

  // Derivados
  const receitaNumero = parseFloat(analytics.receita || '0')
  const pendentes = (appointments || []).filter((a:any)=>a.status==='scheduled')
  const receitaPotencial = receitaNumero + pendentes.reduce((acc:any,a:any)=>acc + (parseFloat(a.valor||'0')||0),0)
  const ocupacao = analytics.total_agendamentos ? Math.round((analytics.confirmados/analytics.total_agendamentos)*100) : 0

  return (
    <div className="space-y-6 p-4 md:p-6">
      <KPICards data={{
        total_agendamentos: analytics.total_agendamentos,
        confirmados: analytics.confirmados,
        nao_compareceu: analytics.nao_compareceu,
        cancelados: analytics.cancelados,
        receita: analytics.receita,
        taxa_confirmacao: analytics.taxa_confirmacao,
        taxa_nao_comparecimento: analytics.taxa_nao_comparecimento,
        ocupacao,
        receita_potencial: receitaPotencial,
        trending_confirmacao: 'flat',
        trending_noshow: 'flat'
      }} />

      <RevenueChart chartData={chartData} />

      <UpcomingAppointments appointments={appointments.map((a:any)=>({
        id: a.id,
        data_hora: a.data_hora,
        cliente: a.client_name || a.client_id,
        servico: a.servico,
        valor: typeof a.valor === 'string' ? parseFloat(a.valor) : a.valor,
        status: a.status
      }))} />

      <SmartAlerts alerts={[]} />

      <ComparisonCards comparisonData={{
        hoje_vs_ontem: { receita: 300, deltaPercent: 12.5, agendamentos: 2, confirmacaoPercent: 3.5, trend: 'up' },
        semana_vs_passada: { receita: 950, deltaPercent: 8.2, confirmacaoPercent: 4.1, trend: 'up' }
      }} />
    </div>
  )
}