import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { getAuthOptions } from '@/lib/auth'
import { supabaseServer } from '@/lib/supabase'
import { z } from 'zod'

const createClientSchema = z.object({
  nome: z.string().min(2),
  telefone: z.string().min(8),
  email: z.string().email().optional(),
  tipo_servico: z.string().optional()
})

export async function GET(req: Request) {
  const session = await getServerSession(getAuthOptions())
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const sb = supabaseServer()
  const salonId = (session as any).salon_id

  const url = new URL(req.url)
  const filterStatus = url.searchParams.get('filter') // 'regular' | 'em_risco' | 'vip'
  const favService = url.searchParams.get('service')
  const period = url.searchParams.get('period') // '7d' | '30d' | '90d'
  const search = url.searchParams.get('q')
  const page = parseInt(url.searchParams.get('page') || '1', 10)
  const pageSize = 20
  const offset = (page - 1) * pageSize

  // Base query
  let query = sb.from('clients').select('*').eq('salon_id', salonId)

  // Period filter by ultima_visita
  if (period) {
    const now = new Date()
    let days = 0
    if (period === '7d') days = 7
    else if (period === '30d') days = 30
    else if (period === '90d') days = 90
    if (days > 0) {
      const from = new Date(now.getTime() - days * 24 * 60 * 60 * 1000)
      query = query.gte('ultima_visita', from.toISOString().slice(0, 10))
    }
  }

  // Favorite service filter (tipo_servico)
  if (favService) {
    query = query.ilike('tipo_servico', `%${favService}%`)
  }

  // Search by name or phone
  if (search) {
    // Supabase doesn't support OR ilike easily in a single call; fetch all and filter client-side.
    const { data: all, error } = await query.order('criado_em', { ascending: false })
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    const filtered = (all || []).filter((c) =>
      (c.nome || '').toLowerCase().includes(search.toLowerCase()) || (c.telefone || '').includes(search)
    )
    // Derive status and VIP
    const withStatus = await enrichStatusAndVip(sb, salonId, filtered)
    const paged = withStatus.slice(offset, offset + pageSize)
    return NextResponse.json({ items: paged, total: withStatus.length, page, pageSize })
  }

  // Otherwise normal query with pagination
  const { data, error } = await query.order('criado_em', { ascending: false }).range(offset, offset + pageSize - 1)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  // Enrich with status/vip and optionally filter by status
  const withStatus = await enrichStatusAndVip(sb, salonId, data || [])
  const afterStatus = filterStatus ? withStatus.filter((c) => c.status === mapFilter(filterStatus)) : withStatus
  return NextResponse.json({ items: afterStatus, total: afterStatus.length, page, pageSize })
}

function mapFilter(f?: string): 'Regular' | 'Em Risco' | 'VIP' | undefined {
  if (!f) return undefined
  const v = f.toLowerCase()
  if (v === 'regular') return 'Regular'
  if (v === 'em_risco') return 'Em Risco'
  if (v === 'vip') return 'VIP'
  return undefined
}

async function enrichStatusAndVip(sb: ReturnType<typeof supabaseServer>, salonId: string, clients: any[]) {
  // Compute VIP threshold (top 20% by total_gasto)
  const totals = clients.map((c) => Number(c.total_gasto || 0)).sort((a, b) => a - b)
  const cutoffIndex = Math.floor(totals.length * 0.8)
  const cutoff = totals[cutoffIndex] || 0

  // For cancelled last appointment check, prefetch last appointment statuses per client
  const clientIds = clients.map((c) => c.id)
  let lastStatuses: Record<string, string> = {}
  if (clientIds.length) {
    const { data: appts } = await sb
      .from('appointments')
      .select('client_id,status,data_hora')
      .in('client_id', clientIds)
      .order('data_hora', { ascending: false })
    if (appts) {
      for (const a of appts) {
        if (!lastStatuses[a.client_id]) lastStatuses[a.client_id] = a.status
      }
    }
  }

  // Prefetch upcoming appointments for next_appointment
  const now = new Date()
  let nextByClient: Record<string, string | null> = {}
  if (clientIds.length) {
    const { data: upcoming } = await sb
      .from('appointments')
      .select('client_id,data_hora')
      .in('client_id', clientIds)
      .gt('data_hora', now.toISOString())
      .order('data_hora', { ascending: true })
    if (upcoming) {
      for (const a of upcoming) {
        if (!nextByClient[a.client_id]) nextByClient[a.client_id] = a.data_hora
      }
    }
  }

  return clients.map((c) => {
    const ultima = c.ultima_visita ? new Date(c.ultima_visita) : null
    const daysSince = ultima ? Math.floor((now.getTime() - ultima.getTime()) / (24 * 60 * 60 * 1000)) : Infinity
    const hasManyNoShows = Number(c.agendamentos_faltou || 0) > 2
    const lastCancelled = (lastStatuses[c.id] || '') === 'cancelled'
    const risk = daysSince > 30 || hasManyNoShows || lastCancelled
    const vip = Number(c.total_gasto || 0) >= cutoff && totals.length > 0
    const status: 'Regular' | 'Em Risco' | 'VIP' = vip ? 'VIP' : risk ? 'Em Risco' : 'Regular'
    return { ...c, status, vip, next_agendamento: nextByClient[c.id] || null }
  })
}

export async function POST(req: Request) {
  const session = await getServerSession(getAuthOptions())
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const sb = supabaseServer()
  const salonId = (session as any).salon_id
  const body = await req.json()
  const parsed = createClientSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.message }, { status: 400 })
  const payload = parsed.data
  const { data, error } = await sb.from('clients').insert({
    id: crypto.randomUUID(),
    salon_id: salonId,
    nome: payload.nome,
    telefone: payload.telefone,
    email: payload.email || null,
    tipo_servico: payload.tipo_servico || null,
    data_primeira_visita: null,
    ultima_visita: null,
    total_gasto: '0',
    total_agendamentos: 0,
    agendamentos_completados: 0,
    agendamentos_faltou: 0,
    criado_em: new Date().toISOString()
  }).select('*').single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}