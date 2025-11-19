import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { getAuthOptions } from '@/lib/auth'
import { supabaseServer } from '@/lib/supabase'

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(getAuthOptions())
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const sb = supabaseServer()
  const salonId = (session as any).salon_id
  const id = params.id

  const { data: client, error: e1 } = await sb.from('clients').select('*').eq('salon_id', salonId).eq('id', id).single()
  if (e1 || !client) return NextResponse.json({ error: e1?.message || 'Not found' }, { status: 404 })

  const { data: profile } = await sb.from('client_profiles').select('*').eq('salon_id', salonId).eq('client_id', id).single()
  const { data: notes } = await sb.from('client_notes').select('*').eq('salon_id', salonId).eq('client_id', id).order('updated_at', { ascending: false }).limit(1)
  const { data: appointments } = await sb.from('appointments').select('*').eq('salon_id', salonId).eq('client_id', id).order('data_hora', { ascending: false }).limit(10)

  const actions = ['send_whatsapp', 'schedule_now', 'mark_vip', 'soft_delete', 'view_contract']

  return NextResponse.json({
    profile: {
      ...client,
      vip: profile?.vip || false,
      status_override: profile?.status_override || null,
    },
    appointments: appointments || [],
    notes: notes && notes.length ? notes[0].notes : '',
    actions
  })
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(getAuthOptions())
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const sb = supabaseServer()
  const salonId = (session as any).salon_id
  const id = params.id
  const body = await req.json()

  const updates: any = {}
  if (body.name) updates.nome = body.name
  if (body.phone) updates.telefone = body.phone
  if (body.email !== undefined) updates.email = body.email || null

  if (Object.keys(updates).length) {
    const { error: uerr } = await sb.from('clients').update(updates).eq('salon_id', salonId).eq('id', id)
    if (uerr) return NextResponse.json({ error: uerr.message }, { status: 500 })
  }

  if (body.notes !== undefined) {
    const { data: existing } = await sb.from('client_notes').select('id').eq('salon_id', salonId).eq('client_id', id).order('updated_at', { ascending: false }).limit(1)
    const payload = { id: crypto.randomUUID(), client_id: id, salon_id: salonId, notes: body.notes, updated_at: new Date().toISOString() }
    if (!existing || !existing.length) {
      await sb.from('client_notes').insert(payload)
    } else {
      await sb.from('client_notes').update({ notes: body.notes, updated_at: new Date().toISOString() }).eq('id', existing[0].id)
    }
  }

  if (body.vip !== undefined || body.status !== undefined) {
    const { data: prof } = await sb.from('client_profiles').select('client_id').eq('salon_id', salonId).eq('client_id', id).single()
    const patch: any = {}
    if (body.vip !== undefined) patch.vip = !!body.vip
    if (body.status !== undefined) patch.status_override = String(body.status).toLowerCase()
    patch.updated_at = new Date().toISOString()
    if (!prof) {
      await sb.from('client_profiles').insert({ client_id: id, salon_id: salonId, vip: !!body.vip, status_override: patch.status_override, updated_at: patch.updated_at })
    } else {
      await sb.from('client_profiles').update(patch).eq('client_id', id)
    }
  }

  return NextResponse.json({ ok: true })
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(getAuthOptions())
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const sb = supabaseServer()
  const salonId = (session as any).salon_id
  const id = params.id

  // Soft delete: set deleted_at
  const { error } = await sb.from('clients').update({ deleted_at: new Date().toISOString() }).eq('salon_id', salonId).eq('id', id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}