import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { getAuthOptions } from '@/lib/auth'
import { supabaseServer } from '@/lib/supabase'
import { setConfig, validateToken } from '@/lib/whatsapp'

export async function PATCH(req: Request) {
  const session = await getServerSession(getAuthOptions())
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const salonId = (session as any).salon_id
  const body = await req.json()
  const token: string | undefined = body.token
  const phone: string | undefined = body.phone_number

  if (!token || !phone) return NextResponse.json({ error: 'Missing token or phone_number' }, { status: 400 })

  const valid = await validateToken(token)
  if (!valid) return NextResponse.json({ error: 'Invalid WhatsApp token' }, { status: 400 })

  await setConfig({ token, phoneNumberId: phone })

  const sb = supabaseServer()
  const { error } = await sb
    .from('auth_salons')
    .update({ whatsapp_token: token, whatsapp_phone_number_id: phone })
    .eq('id', salonId)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}

export async function GET() {
  // simple status endpoint for UI
  const session = await getServerSession(getAuthOptions())
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const sb = supabaseServer()
  const salonId = (session as any).salon_id
  const { data, error } = await sb
    .from('auth_salons')
    .select('whatsapp_token, whatsapp_phone_number_id')
    .eq('id', salonId)
    .single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  const connected = !!(data?.whatsapp_token && data?.whatsapp_phone_number_id)
  return NextResponse.json({ connected, phone_number: data?.whatsapp_phone_number_id || null })
}

export async function POST(req: Request) {
  // action: 'test' | 'disconnect'
  const session = await getServerSession(getAuthOptions())
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const salonId = (session as any).salon_id
  const sb = supabaseServer()
  const { action } = await req.json()
  if (action === 'test') {
    const { data } = await sb
      .from('auth_salons')
      .select('whatsapp_token')
      .eq('id', salonId)
      .single()
    const ok = data?.whatsapp_token ? await validateToken(data.whatsapp_token) : false
    return NextResponse.json({ ok, message: ok ? '✅ Conectado com sucesso!' : '❌ Erro na conexão' })
  }
  if (action === 'disconnect') {
    const { error } = await sb
      .from('auth_salons')
      .update({ whatsapp_token: null, whatsapp_phone_number_id: null })
      .eq('id', salonId)
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ ok: true })
  }
  return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
}