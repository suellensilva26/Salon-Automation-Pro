"use client"
import WhatsAppConfig from '@/components/Automacao/WhatsAppConfig'
import TemplateEditor from '@/components/Automacao/TemplateEditor'
import AutomationStats from '@/components/Automacao/AutomationStats'
import MessageHistory from '@/components/Automacao/MessageHistory'

export default function WhatsAppSettingsPage() {
  return (
    <div className="space-y-6 p-4">
      <h1 className="text-2xl font-bold">Configurações de Automação WhatsApp</h1>
      <AutomationStats />
      <WhatsAppConfig />
      <TemplateEditor />
      <MessageHistory />
    </div>
  )
}