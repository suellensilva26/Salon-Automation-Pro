"use client"
import { SessionProvider } from 'next-auth/react'
import { ReactNode } from 'react'

export default function AuthProvider({ children }: { children: ReactNode }) {
  const enabled = process.env.NEXT_PUBLIC_AUTH_ENABLED === 'true'
  if (!enabled) return <>{children}</>
  return (
    <SessionProvider refetchOnWindowFocus={false}>
      {children}
    </SessionProvider>
  )
}