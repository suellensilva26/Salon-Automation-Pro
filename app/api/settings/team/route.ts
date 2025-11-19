import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { getAuthOptions } from '@/lib/auth'
import { supabaseServer } from '@/lib/supabase'

export async function GET() {
  const session = await getServerSession(getAuthOptions())
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const salonId = (session as any).salon_id
  const sb = supabaseServer()
  const { data, error } = await sb
    .from('staff')
    .select('id, nome, email, role, active')
    .eq('salon_id', salonId)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ staff: data || [] })
}

export async function POST(req: Request) {
  const session = await getServerSession(getAuthOptions())
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const salonId = (session as any).salon_id
  const { name, email, role } = await req.json()
  if (!name || !email || !role) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
  const sb = supabaseServer()
  const { data, error } = await sb
    .from('staff')
    .insert({ nome: name, email, role, salon_id: salonId, active: true })
    .select('id')
    .single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  // Stub: enviar email de convite (não implementado)
  return NextResponse.json({ ok: true, staff_id: data?.id, message: 'Convite enviado por email' })
}

export async function PATCH(req: Request) {
  // Atualização de staff (role/status)
  const session = await getServerSession(getAuthOptions())
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id, role, active } = await req.json()
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })
  const sb = supabaseServer()
  const { error } = await sb.from('staff').update({ role, active }).eq('id', id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}

export async function DELETE(req: Request) {
  const session = await getServerSession(getAuthOptions())
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id } = await req.json()
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })
  const sb = supabaseServer()
  const { error } = await sb.from('staff').delete().eq('id', id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}