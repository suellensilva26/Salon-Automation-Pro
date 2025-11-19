import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { getAuthOptions } from '@/lib/auth'
import { supabaseServer } from '@/lib/supabase'
import { z } from 'zod'

const updateSchema = z.object({
  status: z.enum(['scheduled','confirmed_whatsapp','completed','no_show','cancelled']).optional(),
  data_hora: z.string().optional(),
  servico: z.string().min(2).optional(),
  staff_id: z.string().uuid().optional(),
  valor: z.number().nonnegative().optional(),
  observacoes: z.string().optional()
}).refine(obj => Object.keys(obj).length > 0, { message: 'No fields to update' })

export async function PATCH(_req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(getAuthOptions())
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const salonId = (session as any).salon_id
  const sb = supabaseServer()
  const body = await _req.json()
  const parsed = updateSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.message }, { status: 400 })
  const p = parsed.data as any
  if (p.valor !== undefined) p.valor = String(p.valor)
  const { data, error } = await sb
    .from('appointments')
    .update(p)
    .eq('id', params.id)
    .eq('salon_id', salonId)
    .select('*')
    .single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}