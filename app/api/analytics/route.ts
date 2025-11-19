import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { getAuthOptions } from '@/lib/auth'
import { supabaseServer } from '@/lib/supabase'

export async function GET() {
  const session = await getServerSession(getAuthOptions())
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const salonId = (session as any).salon_id
  const sb = supabaseServer()
  const today = new Date().toISOString().slice(0, 10)
  let { data: analytics } = await sb
    .from('daily_analytics')
    .select('*')
    .eq('salon_id', salonId)
    .eq('data', today)
    .maybeSingle()

  if (!analytics) {
    const { data: appointments } = await sb
      .from('appointments')
      .select('status, valor')
      .eq('salon_id', salonId)
    const total = appointments?.length || 0
    const confirmados = appointments?.filter((a) => a.status === 'confirmed_whatsapp').length || 0
    const cancelados = appointments?.filter((a) => a.status === 'cancelled').length || 0
    const nao_compareceu = appointments?.filter((a) => a.status === 'no_show').length || 0
    const receita = (appointments || []).reduce((acc, a) => acc + parseFloat(a.valor || '0'), 0)
    const ticket_medio = total ? receita / total : 0
    const taxa_confirmacao = total ? (confirmados / total) * 100 : 0
    const taxa_nao_comparecimento = total ? (nao_compareceu / total) * 100 : 0
    const insert = {
      id: crypto.randomUUID(),
      salon_id: salonId,
      data: today,
      total_agendamentos: total,
      confirmados,
      nao_compareceu,
      cancelados,
      receita: String(receita.toFixed(2)),
      ticket_medio: String(ticket_medio.toFixed(2)),
      taxa_confirmacao: String(taxa_confirmacao.toFixed(2)),
      taxa_nao_comparecimento: String(taxa_nao_comparecimento.toFixed(2)),
      criado_em: new Date().toISOString()
    }
    const { data } = await sb.from('daily_analytics').insert(insert).select('*').single()
    analytics = data || insert
  }
  return NextResponse.json(analytics)
}