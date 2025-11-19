import { NextAuthOptions, getServerSession } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { SupabaseAdapter } from '@auth/supabase-adapter'
import { supabaseServer } from './supabase'
import { comparePassword } from './utils'

export function getAuthOptions(): NextAuthOptions {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !secret) {
    throw new Error('Supabase Adapter env missing')
  }
  return {
    adapter: SupabaseAdapter({ url, secret }),
    session: { strategy: 'jwt' },
    providers: [
      CredentialsProvider({
        name: 'Email e Senha',
        credentials: {
          email: { label: 'Email', type: 'text' },
          password: { label: 'Senha', type: 'password' }
        },
        async authorize(credentials) {
          const email = credentials?.email?.toLowerCase()
          const password = credentials?.password || ''
          if (!email || !password) return null
          const sb = supabaseServer()

          // Autentica como dona de salão
          const { data: salon, error: salonErr } = await sb
            .from('auth_salons')
            .select('*')
            .eq('email', email)
            .limit(1)
            .maybeSingle()
          if (!salonErr && salon) {
            const ok = await comparePassword(password, salon.password_hash)
            if (ok) {
              return {
                id: salon.id,
                name: salon.nome_salao,
                email: salon.email,
                role: 'admin',
                salon_id: salon.id
              } as any
            }
          }

          // Autentica como funcionário
          const { data: staff, error: staffErr } = await sb
            .from('staff')
            .select('*')
            .eq('email', email)
            .eq('active', true)
            .limit(1)
            .maybeSingle()
          if (!staffErr && staff) {
            const ok = await comparePassword(password, staff.password_hash)
            if (ok) {
              return {
                id: staff.id,
                name: staff.nome,
                email: staff.email,
                role: staff.role,
                salon_id: staff.salon_id
              } as any
            }
          }
          return null
        }
      })
    ],
    pages: { signIn: '/login' },
    callbacks: {
      async jwt({ token, user }) {
        if (user) {
          const anyUser = user as any
          token.role = anyUser.role
          ;(token as any).salon_id = anyUser.salon_id
        }
        return token
      },
      async session({ session, token }) {
        ;(session as any).role = (token as any).role
        ;(session as any).salon_id = (token as any).salon_id
        return session
      }
    }
  }
}

export async function getServerSessionSafe() {
  try {
    return await getServerSession(getAuthOptions())
  } catch (e) {
    return null
  }
}