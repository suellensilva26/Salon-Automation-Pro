import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { getAuthOptions } from '@/lib/auth'

export async function POST(req: Request, { params }: { params: { id: string } }) {
  // Stub que simula enfileiramento de mensagem no WhatsApp
  try {
    const session = await getServerSession(getAuthOptions())
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  } catch {
    // Ambiente sem auth: permitir stub em dev para validação de UI
  }
  const body = await req.json().catch(() => ({}))
  const tipo = body?.tipo || 'confirmacao'
  return NextResponse.json({ ok: true, id: params.id, queued: true, tipo })
}