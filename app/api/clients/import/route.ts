import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { getAuthOptions } from '@/lib/auth'
import { supabaseServer } from '@/lib/supabase'

function parseCSV(csv: string): Array<{ nome: string; telefone: string; email?: string; total_gasto?: number; data_primeira_visita?: string }> {
  const lines = csv.trim().split(/\r?\n/)
  const header = lines.shift()?.split(',').map((h) => h.trim().toLowerCase()) || []
  const idx = {
    nome: header.indexOf('nome'),
    telefone: header.indexOf('telefone'),
    email: header.indexOf('email'),
    total_gasto: header.indexOf('total gasto'),
    data_primeira_visita: header.indexOf('data primeira visita')
  }
  const rows: any[] = []
  for (const line of lines) {
    const cols = line.split(',')
    const nome = cols[idx.nome]?.trim()
    const telefone = cols[idx.telefone]?.trim()
    if (!nome || !telefone) continue
    rows.push({
      nome,
      telefone,
      email: idx.email >= 0 ? cols[idx.email]?.trim() : undefined,
      total_gasto: idx.total_gasto >= 0 ? Number(cols[idx.total_gasto] || 0) : undefined,
      data_primeira_visita: idx.data_primeira_visita >= 0 ? cols[idx.data_primeira_visita]?.trim() : undefined
    })
  }
  return rows
}

export async function POST(req: Request) {
  const session = await getServerSession(getAuthOptions())
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const sb = supabaseServer()
  const salonId = (session as any).salon_id
  const contentType = req.headers.get('content-type') || ''
  let payload: { csv?: string } = {}
  if (contentType.includes('application/json')) {
    payload = await req.json()
  } else {
    const text = await req.text()
    payload.csv = text
  }

  const csv = payload.csv || ''
  if (!csv) return NextResponse.json({ error: 'CSV vazio' }, { status: 400 })
  const rows = parseCSV(csv)
  if (!rows.length) return NextResponse.json({ error: 'Nenhuma linha válida encontrada' }, { status: 400 })

  const inserts = rows.map((r) => ({
    id: crypto.randomUUID(),
    salon_id: salonId,
    nome: r.nome,
    telefone: r.telefone,
    email: r.email || null,
    total_gasto: r.total_gasto ?? 0,
    data_primeira_visita: r.data_primeira_visita || null,
    criado_em: new Date().toISOString()
  }))

  const { error } = await sb.from('clients').insert(inserts)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ imported: inserts.length })
}