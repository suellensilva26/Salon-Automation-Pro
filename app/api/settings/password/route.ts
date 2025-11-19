import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { getAuthOptions } from '@/lib/auth'
import { supabaseServer } from '@/lib/supabase'
import bcrypt from 'bcryptjs'

export async function PATCH(req: Request) {
  const session = await getServerSession(getAuthOptions())
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const userEmail = (session as any).user?.email
  const { old_password, new_password } = await req.json()
  if (!old_password || !new_password) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })

  const sb = supabaseServer()
  // altera senha do proprietário do salão (auth_salons)
  const { data, error } = await sb
    .from('auth_salons')
    .select('id, email, password_hash')
    .eq('email', userEmail)
    .single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  if (!data) return NextResponse.json({ error: 'Owner not found' }, { status: 404 })
  const ok = await bcrypt.compare(old_password, data.password_hash)
  if (!ok) return NextResponse.json({ error: 'Incorrect password' }, { status: 400 })
  const newHash = await bcrypt.hash(new_password, 10)
  const { error: updErr } = await sb.from('auth_salons').update({ password_hash: newHash }).eq('id', data.id)
  if (updErr) return NextResponse.json({ error: updErr.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}