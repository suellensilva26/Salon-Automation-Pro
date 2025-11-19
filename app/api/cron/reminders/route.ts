import { NextResponse } from 'next/server'
import { runReminderTick } from '@/lib/cron/reminders'
import { retryFailedMessages } from '@/lib/whatsapp'

export async function POST() {
  const result = await runReminderTick()
  const retried = await retryFailedMessages()
  return NextResponse.json({ ...result, retried: retried.retried })
}