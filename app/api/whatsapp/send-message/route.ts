import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { getAuthOptions } from '@/lib/auth'
import { getConfig, getTemplate, sendMessage } from '@/lib/whatsapp'

type Body = {
  client_id: string
  tipo: 'confirmacao' | 'lembrete_24h' | 'lembrete_2h' | 'follow_up' | 'reengagement_14d'
  appointment_id?: string
}

async function fetchClients() {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || ''}/api/clients`, { cache: 'no-store' })
  return res.json()
}

async function fetchAppointment(id: string) {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || ''}/api/appointments/${id}`, { cache: 'no-store' })
    return res.ok ? res.json() : null
  } catch { return null }
}

export async function POST(req: Request) {
  const session = await getServerSession(getAuthOptions())
  if (!session && process.env.NODE_ENV === 'production') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const cfg = getConfig()
  const body = (await req.json()) as Body
  const clients = await fetchClients()
  const client = (clients as any[]).find(c => c.id === body.client_id)
  if (!client) return NextResponse.json({ error: 'Cliente não encontrado' }, { status: 404 })
  const appt = body.appointment_id ? await fetchAppointment(body.appointment_id) : null
  const template = getTemplate(body.tipo as any)
  const date = appt ? new Date(appt.data_hora) : null
  const variables = {
    Cliente: client.nome,
    Serviço: appt?.servico || '',
    Data: date ? date.toLocaleDateString() : '',
    Hora: date ? date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '',
    Link: process.env.NEXT_PUBLIC_BASE_URL ? `${process.env.NEXT_PUBLIC_BASE_URL}/agenda` : 'http://localhost:3000/agenda'
  }
  const phone = client.telefone?.startsWith('55') ? client.telefone : `55${client.telefone}`
  const result = await sendMessage(phone, template, variables, body.tipo as any, { client_id: client.id, client_name: client.nome, appointment_id: body.appointment_id })
  return NextResponse.json({ status: result.status, message_id: result.message_id, sent_at: result.sent_at })
}