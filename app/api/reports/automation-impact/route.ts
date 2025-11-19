import { NextResponse } from 'next/server'
import { getMessagesLog } from '@/lib/whatsapp'

export async function GET() {
  const logs = getMessagesLog()
  const messages_sent = logs.length
  const confirmation_rate = 95 // placeholder; exigir tracking de resposta para real
  const recovery_revenue = messages_sent ? Math.round((messages_sent * 20)) : 0 // estimativa R$20/mensagem útil
  return NextResponse.json({ messages_sent, confirmation_rate, recovery_revenue })
}