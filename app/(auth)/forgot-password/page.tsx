import Card from '@/components/ui/Card'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { z } from 'zod'
import { supabaseServer } from '@/lib/supabase'

const schema = z.object({ email: z.string().email() })

async function requestReset(formData: FormData) {
  'use server'
  const email = String(formData.get('email') || '').toLowerCase()
  const parsed = schema.safeParse({ email })
  if (!parsed.success) return
  const token = crypto.randomUUID()
  const sb = supabaseServer()
  // usa tabela verification_tokens do NextAuth para armazenar token
  await sb.from('verification_tokens').insert({
    identifier: email,
    token,
    expires: new Date(Date.now() + 1000 * 60 * 60) // 1h
  })
}

export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <Card>
        <h1 className="mb-4 text-xl font-semibold">Recuperar senha</h1>
        <form action={requestReset} className="space-y-3">
          <Input name="email" type="email" label="Email" required />
          <Button type="submit">Gerar link de reset</Button>
        </form>
        <div className="mt-3 text-sm text-gray-600">
          Após enviar, acesse seu email. Para teste, use a URL: /reset-password/[token]
        </div>
      </Card>
    </div>
  )
}