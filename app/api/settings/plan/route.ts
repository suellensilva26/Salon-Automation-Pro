import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { getAuthOptions } from '@/lib/auth'
import { supabaseServer } from '@/lib/supabase'

export async function GET() {
  const session = await getServerSession(getAuthOptions())
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const salonId = (session as any).salon_id
  const sb = supabaseServer()
  const { data, error } = await sb
    .from('auth_salons')
    .select('subscription_plan, subscription_status, subscription_renewal_date, stripe_customer_id, payment_method_mask')
    .eq('id', salonId)
    .single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  // Stub invoices
  const invoices = [
    { id: 'inv_001', date: '2025-10-20', amount: 19700, status: 'paid' },
    { id: 'inv_002', date: '2025-09-20', amount: 19700, status: 'paid' },
    { id: 'inv_003', date: '2025-08-20', amount: 19700, status: 'paid' },
  ]
  return NextResponse.json({
    plan: data?.subscription_plan || 'Pro',
    status: data?.subscription_status || 'active',
    renewal_date: data?.subscription_renewal_date || null,
    payment_method: data?.payment_method_mask || 'Cartão Crédito ****1234',
    invoices,
  })
}

export async function PATCH(req: Request) {
  const session = await getServerSession(getAuthOptions())
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const salonId = (session as any).salon_id
  const { plan_id, payment_method_mask } = await req.json()
  const sb = supabaseServer()
  const updates: any = {}
  if (plan_id) updates.subscription_plan = plan_id
  if (payment_method_mask) updates.payment_method_mask = payment_method_mask
  if (!Object.keys(updates).length) return NextResponse.json({ error: 'No fields' }, { status: 400 })
  const { error } = await sb.from('auth_salons').update(updates).eq('id', salonId)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}