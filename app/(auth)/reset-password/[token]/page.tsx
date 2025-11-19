import Card from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { supabaseServer } from '@/lib/supabase'
import { hashPassword } from '@/lib/utils'
import { redirect } from 'next/navigation'

async function reset(formData: FormData) {
  'use server'
  const token = String(formData.get('token') || '')
  const password = String(formData.get('password') || '')
  if (!token || password.length < 6) return
  const sb = supabaseServer()
  const { data: vt } = await sb
    .from('verification_tokens')
    .select('*')
    .eq('token', token)
    .limit(1)
    .maybeSingle()
  if (!vt || new Date(vt.expires).getTime() < Date.now()) return
  const email = vt.identifier
  // tenta atualizar em auth_salons
  const hash = await hashPassword(password)
  const { data: salon } = await sb
    .from('auth_salons')
    .select('id')
    .eq('email', email)
    .maybeSingle()
  if (salon) {
    await sb.from('auth_salons').update({ password_hash: hash, updated_at: new Date().toISOString() }).eq('id', salon.id)
  } else {
    // senão, atualiza staff
    const { data: staff } = await sb
      .from('staff')
      .select('id')
      .eq('email', email)
      .maybeSingle()
    if (staff) {
      await sb.from('staff').update({ password_hash: hash }).eq('id', staff.id)
    }
  }
  await sb.from('verification_tokens').delete().eq('token', token)
  redirect('/login')
}

export default function ResetPasswordPage({ params }: { params: { token: string } }) {
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <Card>
        <h1 className="mb-4 text-xl font-semibold">Definir nova senha</h1>
        <form action={reset} className="space-y-3">
          <input type="hidden" name="token" defaultValue={params.token} />
          <Input name="password" type="password" label="Nova senha" required />
          <Button type="submit">Atualizar senha</Button>
        </form>
      </Card>
    </div>
  )
}