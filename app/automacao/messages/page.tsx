"use client"
import MessageHistory from '@/components/Automacao/MessageHistory'

export default function AutomationMessagesPage() {
  return (
    <div className="space-y-6 p-4">
      <h1 className="text-2xl font-bold">Histórico de Mensagens</h1>
      <MessageHistory />
    </div>
  )
}