import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { getAuthOptions } from '@/lib/auth'
import { supabaseServer } from '@/lib/supabase'
import { sendMessage, getTemplate } from '@/lib/whatsapp'

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(getAuthOptions())
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const sb = supabaseServer()
  const salonId = (session as any).salon_id
  const id = params.id
  const body = await req.json()
  const { template, variables, tipo } = body || {}

  const { data: client, error: e1 } = await sb.from('clients').select('*').eq('salon_id', salonId).eq('id', id).single()
  if (e1 || !client) return NextResponse.json({ error: e1?.message || 'Not found' }, { status: 404 })

  const tpl = template || getTemplate(tipo || 'confirmacao')
  const phone = client.telefone
  const name = client.nome

  const result = await sendMessage(phone, tpl, variables || { Cliente: name }, tipo || 'confirmacao', { client_id: id, client_name: name })
  return NextResponse.json(result)
}