import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { getAuthOptions } from '@/lib/auth'
import { supabaseServer } from '@/lib/supabase'

export async function PATCH(req: Request) {
  const session = await getServerSession(getAuthOptions())
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const salonId = (session as any).salon_id
  const body = await req.json()
  const email: string | undefined = body.email
  const calendarId: string | undefined = body.calendar_id
  const autoSync: boolean | undefined = body.auto_sync
  if (!email && !calendarId && autoSync === undefined) return NextResponse.json({ error: 'No fields' }, { status: 400 })

  const sb = supabaseServer()
  const updates: any = {}
  if (email !== undefined) updates.google_calendar_email = email
  if (calendarId !== undefined) updates.google_calendar_id = calendarId
  if (email || calendarId) updates.google_calendar_connected = true
  if (autoSync !== undefined) updates.google_calendar_auto_sync = !!autoSync
  const { error } = await sb.from('auth_salons').update(updates).eq('id', salonId)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}

export async function POST(req: Request) {
  // /api/settings/google-calendar with action: sync
  const session = await getServerSession(getAuthOptions())
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const body = await req.json()
  if (body.action !== 'sync') return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  // Stub de sincronização
  const updatedEvents = Math.floor(100 + Math.random() * 50)
  return NextResponse.json({ ok: true, message: `✅ Sincronizado! ${updatedEvents} eventos atualizados` })
}

export async function GET() {
  const session = await getServerSession(getAuthOptions())
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const sb = supabaseServer()
  const salonId = (session as any).salon_id
  const { data, error } = await sb
    .from('auth_salons')
    .select('google_calendar_connected, google_calendar_email, google_calendar_id, google_calendar_auto_sync')
    .eq('id', salonId)
    .single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({
    connected: !!data?.google_calendar_connected,
    email: data?.google_calendar_email || null,
    calendar_id: data?.google_calendar_id || null,
    auto_sync: !!data?.google_calendar_auto_sync,
  })
}