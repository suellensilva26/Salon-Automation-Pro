import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { getAuthOptions } from '@/lib/auth'
import { getConfig, setConfig } from '@/lib/whatsapp'

export async function GET() {
  const session = await getServerSession(getAuthOptions())
  if (!session && process.env.NODE_ENV === 'production') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  return NextResponse.json(getConfig())
}

export async function PATCH(req: Request) {
  const session = await getServerSession(getAuthOptions())
  if (!session && process.env.NODE_ENV === 'production') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const payload = await req.json()
  const cfg = setConfig(payload)
  return NextResponse.json(cfg)
}