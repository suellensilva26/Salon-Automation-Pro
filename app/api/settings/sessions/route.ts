import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { getAuthOptions } from '@/lib/auth'
import { supabaseServer } from '@/lib/supabase'

export async function GET(req: Request) {
  const session = await getServerSession(getAuthOptions())
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const userId = (session as any).user?.id
  const sb = supabaseServer()
  const { data, error } = await sb
    .from('sessions')
    .select('id, session_token, expires')
    .eq('user_id', userId)
    .order('expires', { ascending: false })
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  const sessions = (data || []).map((s) => ({
    id: s.id,
    device: 'Desconhecido',
    location: '—',
    login_at: s.expires,
    status: new Date(s.expires) > new Date() ? 'active' : 'expired',
  }))
  return NextResponse.json({ sessions })
}

export async function DELETE(req: Request) {
  const session = await getServerSession(getAuthOptions())
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id } = await req.json()
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })
  const sb = supabaseServer()
  const { error } = await sb.from('sessions').delete().eq('id', id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}