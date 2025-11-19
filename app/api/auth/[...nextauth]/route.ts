import NextAuth from 'next-auth'
import { getAuthOptions } from '@/lib/auth'
import { NextResponse } from 'next/server'

function buildHandler() {
  try {
    return NextAuth(getAuthOptions())
  } catch (e: any) {
    return async () =>
      NextResponse.json(
        { error: 'Auth not configured', details: e?.message ?? String(e) },
        { status: 503 }
      )
  }
}

const baseHandler = buildHandler()

export async function GET(req: Request, ctx: any) {
  try {
    return await baseHandler(req as any, ctx as any)
  } catch (e: any) {
    return NextResponse.json(
      { error: 'Auth runtime error', details: e?.message ?? String(e) },
      { status: 500 }
    )
  }
}

export const POST = GET