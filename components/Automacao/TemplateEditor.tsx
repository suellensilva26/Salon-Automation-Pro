"use client"
import { useEffect, useState } from 'react'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'

type Templates = Record<string, string>

export default function TemplateEditor() {
  const [templates, setTemplates] = useState<Templates>({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch('/api/whatsapp/config').then(r => r.json()).then(cfg => setTemplates(cfg.templates || {}))
  }, [])

  async function save() {
    setSaving(true)
    await fetch('/api/whatsapp/config', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ templates })
    })
    setSaving(false)
  }

  return (
    <Card>
      <h3 className="text-lg font-semibold">Templates de Mensagem</h3>
      <div className="mt-4 grid grid-cols-1 gap-4">
        {Object.entries(templates).map(([key, value]) => (
          <label key={key} className="block">
            <span className="mb-2 block text-sm font-medium text-gray-700">{key}</span>
            <textarea
              className="min-h-[120px] w-full rounded-md border border-gray-300 p-2 text-sm"
              value={value}
              onChange={(e) => setTemplates(t => ({ ...t, [key]: e.target.value }))}
            />
          </label>
        ))}
      </div>
      <div className="mt-4">
        <Button onClick={save} disabled={saving}>Salvar Templates</Button>
      </div>
      <p className="mt-2 text-sm text-gray-600">Variáveis suportadas: [Cliente], [Serviço], [Data], [Hora], [Link]</p>
    </Card>
  )
}