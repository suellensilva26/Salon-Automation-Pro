"use client"
import { useState } from 'react'
import Button from '@/components/ui/Button'
import SalonInfo from './SalonInfo'
import WhatsAppConfig from './WhatsAppConfig'
import GoogleCalendarConfig from './GoogleCalendarConfig'
import TeamManagement from './TeamManagement'
import PlanManagement from './PlanManagement'
import SecuritySettings from './SecuritySettings'

const tabs = [
  { key: 'salon', label: 'Informações do Salão' },
  { key: 'whatsapp', label: 'Integração WhatsApp' },
  { key: 'google', label: 'Integração Google Calendar' },
  { key: 'team', label: 'Equipe' },
  { key: 'plan', label: 'Plano e Pagamento' },
  { key: 'security', label: 'Segurança' },
]

export default function SettingsTabs() {
  const [tab, setTab] = useState<string>('salon')
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <Button
            key={t.key}
            variant={tab === t.key ? 'primary' : 'outline'}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </Button>
        ))}
      </div>
      {tab === 'salon' && <SalonInfo />}
      {tab === 'whatsapp' && <WhatsAppConfig />}
      {tab === 'google' && <GoogleCalendarConfig />}
      {tab === 'team' && <TeamManagement />}
      {tab === 'plan' && <PlanManagement />}
      {tab === 'security' && <SecuritySettings />}
    </div>
  )
}