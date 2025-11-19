import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { getAuthOptions } from '@/lib/auth'
import { getMessagesLog } from '@/lib/whatsapp'

export async function GET() {
  const session = await getServerSession(getAuthOptions())
  if (!session && process.env.NODE_ENV === 'production') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const logs = getMessagesLog()
  return NextResponse.json(logs)
}