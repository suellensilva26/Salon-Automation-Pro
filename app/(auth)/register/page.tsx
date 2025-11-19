import Card from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { z } from 'zod'
import { maskPhoneBrazil } from '@/lib/utils'
import { supabaseServer } from '@/lib/supabase'
import { hashPassword } from '@/lib/utils'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

const schema = z.object({
  nome_salao: z.string().min(2),
  email: z.string().email(),
  telefone: z.string().min(8),
  password: z.string().min(6)
})

async function createSalon(formData: FormData) {
  'use server'
  const nome_salao = String(formData.get('nome_salao') || '')
  const email = String(formData.get('email') || '').toLowerCase()
  const telefone = maskPhoneBrazil(String(formData.get('telefone') || ''))
  const password = String(formData.get('password') || '')
  const parsed = schema.safeParse({ nome_salao, email, telefone, password })
  if (!parsed.success) return
  const password_hash = await hashPassword(password)
  const sb = supabaseServer()
  const { data, error } = await sb.from('auth_salons').insert({
    id: crypto.randomUUID(),
    nome_salao,
    email,
    password_hash,
    telefone,
    status: 'trial',
    subscription_plan: 'starter',
    subscription_active: false,
    whatsapp_token: null,
    google_calendar_token: null,
    stripe_customer_id: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }).select('id').single()
  if (error) return
  revalidatePath('/login')
  redirect('/login')
}

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <Card>
        <h1 className="mb-4 text-xl font-semibold">Criar conta do salão</h1>
        <form action={createSalon} className="space-y-3">
          <Input name="nome_salao" label="Nome do salão" required />
          <Input name="email" type="email" label="Email" required />
          <Input name="telefone" label="Telefone (WhatsApp)" required />
          <Input name="password" type="password" label="Senha" required />
          <Button type="submit">Criar conta</Button>
        </form>
      </Card>
    </div>
  )
}