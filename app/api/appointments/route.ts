import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { getAuthOptions } from '@/lib/auth'
import { supabaseServer } from '@/lib/supabase'
import { z } from 'zod'

const createSchema = z.object({
  client_id: z.string().uuid(),
  staff_id: z.string().uuid(),
  data_hora: z.string(),
  servico: z.string().min(2),
  duracao_minutos: z.number().int().min(10),
  valor: z.number().nonnegative(),
  observacoes: z.string().optional()
})

export async function GET(req: Request) {
  const session = await getServerSession(getAuthOptions())
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const salonId = (session as any).salon_id
  const sb = supabaseServer()
  const url = new URL(req.url)
  const date = url.searchParams.get('date') // YYYY-MM-DD
  let query = sb.from('appointments').select('*').eq('salon_id', salonId)
  if (date) {
    const start = `${date}T00:00:00`
    const end = `${date}T23:59:59`
    query = query.gte('data_hora', start).lte('data_hora', end)
  }
  const { data, error } = await query.order('data_hora')
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(req: Request) {
  const session = await getServerSession(getAuthOptions())
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const salonId = (session as any).salon_id
  const sb = supabaseServer()
  const body = await req.json()
  const parsed = createSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.message }, { status: 400 })
  const p = parsed.data
  const { data, error } = await sb.from('appointments').insert({
    id: crypto.randomUUID(),
    salon_id: salonId,
    client_id: p.client_id,
    staff_id: p.staff_id,
    data_hora: p.data_hora,
    servico: p.servico,
    duracao_minutos: p.duracao_minutos,
    valor: String(p.valor),
    status: 'scheduled',
    confirmado_whatsapp: false,
    confirmado_em: null,
    lembrete_24h_enviado: false,
    lembrete_2h_enviado: false,
    sinal_pago: false,
    sinal_valor: null,
    observacoes: p.observacoes || null,
    criado_em: new Date().toISOString()
  }).select('*').single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}