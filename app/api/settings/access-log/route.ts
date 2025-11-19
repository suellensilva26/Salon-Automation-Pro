import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { getAuthOptions } from '@/lib/auth'

export async function GET(req: Request) {
  const session = await getServerSession(getAuthOptions())
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { searchParams } = new URL(req.url)
  const period = searchParams.get('period') || '30d'
  // Stub de logs
  const now = new Date()
  const entries = Array.from({ length: 12 }).map((_, i) => {
    const d = new Date(now)
    d.setDate(d.getDate() - i)
    return {
      date: d.toISOString().split('T')[0],
      time: d.toTimeString().slice(0, 8),
      ip: `192.168.0.${10 + i}`,
      action: i % 3 === 0 ? 'login' : 'update_settings',
      result: i % 5 === 0 ? 'failed' : 'success',
    }
  })
  return NextResponse.json({ period, logs: entries })
}