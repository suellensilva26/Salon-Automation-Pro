import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { getAuthOptions } from '@/lib/auth'
import { supabaseServer } from '@/lib/supabase'

export async function GET() {
  const session = await getServerSession(getAuthOptions())
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const sb = supabaseServer()
  const salonId = (session as any).salon_id
  const { data, error } = await sb
    .from('auth_salons')
    .select('nome_salao, logo_url, endereco, telefone, email, website, horarios_json, dias_fechados_json, tempo_padrao_agendamento')
    .eq('id', salonId)
    .single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({
    nome: data?.nome_salao,
    logo: data?.logo_url,
    endereco: data?.endereco,
    telefone: data?.telefone,
    email: data?.email,
    website: data?.website,
    horarios: data?.horarios_json || null,
    dias_fechados: data?.dias_fechados_json || [],
    tempo_padrao: data?.tempo_padrao_agendamento || 60,
  })
}

export async function PATCH(req: Request) {
  const session = await getServerSession(getAuthOptions())
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const sb = supabaseServer()
  const salonId = (session as any).salon_id
  const body = await req.json()

  const payload: any = {}
  if (body.nome !== undefined) payload.nome_salao = body.nome
  if (body.logo !== undefined) payload.logo_url = body.logo
  if (body.endereco !== undefined) payload.endereco = body.endereco
  if (body.telefone !== undefined) payload.telefone = body.telefone
  if (body.email !== undefined) payload.email = body.email
  if (body.website !== undefined) payload.website = body.website
  if (body.horarios !== undefined) payload.horarios_json = JSON.stringify(body.horarios)
  if (body.dias_fechados !== undefined) payload.dias_fechados_json = JSON.stringify(body.dias_fechados)
  if (body.tempo_padrao !== undefined) payload.tempo_padrao_agendamento = body.tempo_padrao

  if (!Object.keys(payload).length) return NextResponse.json({ error: 'No fields' }, { status: 400 })

  const { error } = await sb.from('auth_salons').update(payload).eq('id', salonId)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}