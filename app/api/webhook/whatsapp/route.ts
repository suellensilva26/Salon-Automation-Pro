import { NextResponse } from 'next/server'

// Webhook simples para registrar respostas e atualizar status do agendamento
// Espera JSON: { appointment_id: string, text: string, client_id?: string }
export async function POST(req: Request) {
  const body = await req.json()
  const text: string = (body?.text || '').trim().toUpperCase()
  const apptId: string | undefined = body?.appointment_id
  if (!apptId) return NextResponse.json({ error: 'appointment_id obrigatório' }, { status: 400 })

  let patch: any = {}
  if (text.includes('SIM')) {
    patch = { status: 'confirmed_whatsapp', confirmado_whatsapp: true, confirmado_em: new Date().toISOString() }
  } else if (text.includes('NAO') || text.includes('NÃO')) {
    patch = { status: 'cancelled' }
  } else {
    // Ignora outras respostas
    return NextResponse.json({ ok: true })
  }

  try {
    await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || ''}/api/appointments/${apptId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch)
    })
  } catch {}
  return NextResponse.json({ ok: true })
}