import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { getAuthOptions } from '@/lib/auth'
import { getConfig, validateToken, sendMessage } from '@/lib/whatsapp'

export async function POST() {
  const session = await getServerSession(getAuthOptions())
  if (!session && process.env.NODE_ENV === 'production') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const val = validateToken()
  const cfg = getConfig()
  const phone = cfg.phone_number || process.env.WHATSAPP_TEST_RECIPIENT || ''
  if (!phone) return NextResponse.json({ success: false, message: 'Sem número de teste configurado' }, { status: 400 })
  const result = await sendMessage(phone.startsWith('55') ? phone : `55${phone}`, 'Teste de conexão OK ✅', {}, 'manual' as any)
  return NextResponse.json({ success: result.status === 'sent', message: val.valid ? 'Token válido' : `Token inválido: ${val.reason || ''}` })
}