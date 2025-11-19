import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { getAuthOptions } from '@/lib/auth'
import { supabaseServer } from '@/lib/supabase'

function generateBackupCodes(n = 8) {
  const codes: string[] = []
  for (let i = 0; i < n; i++) {
    codes.push(Math.random().toString(36).slice(2, 8).toUpperCase())
  }
  return codes
}

export async function POST() {
  const session = await getServerSession(getAuthOptions())
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const salonId = (session as any).salon_id
  const sb = supabaseServer()
  const backup_codes = generateBackupCodes()
  const qr_code = 'otpauth://totp/SalonApp?secret=DEVSECRET&issuer=SalonApp'
  const { error } = await sb
    .from('auth_salons')
    .update({ two_factor_enabled: true, two_factor_backup_codes: JSON.stringify(backup_codes) })
    .eq('id', salonId)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ qr_code, backup_codes })
}

export async function DELETE() {
  const session = await getServerSession(getAuthOptions())
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const salonId = (session as any).salon_id
  const sb = supabaseServer()
  const { error } = await sb
    .from('auth_salons')
    .update({ two_factor_enabled: false, two_factor_backup_codes: null })
    .eq('id', salonId)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}