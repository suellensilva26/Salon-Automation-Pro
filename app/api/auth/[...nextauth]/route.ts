import NextAuth from 'next-auth'
import { getAuthOptions } from '@/lib/auth'
import { NextResponse } from 'next/server'

let handler: any
try {
  handler = NextAuth(getAuthOptions())
} catch (e) {
  handler = async () =>
    NextResponse.json({ error: 'Auth not configured' }, { status: 503 })
}

export { handler as GET, handler as POST }