"use client"
import { useEffect, useState } from 'react'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'

type Horarios = { [dia: string]: { abre: string; fecha: string; fechado?: boolean } }

export default function SalonInfo() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    nome: '',
    logo: '',
    endereco: '',
    telefone: '',
    email: '',
    website: '',
    tempo_padrao: 60,
  })
  const [horarios, setHorarios] = useState<Horarios>({
    Segunda: { abre: '08:00', fecha: '18:00' },
    Terca: { abre: '08:00', fecha: '18:00' },
    Quarta: { abre: '08:00', fecha: '18:00' },
    Quinta: { abre: '08:00', fecha: '18:00' },
    Sexta: { abre: '08:00', fecha: '18:00' },
    Sabado: { abre: '09:00', fecha: '14:00' },
    Domingo: { abre: '00:00', fecha: '00:00', fechado: true },
  })
  const [diasFechados, setDiasFechados] = useState<string[]>([])
  const [message, setMessage] = useState<string>('')

  useEffect(() => {
    ;(async () => {
      try {
        const res = await fetch('/api/settings/salon')
        const data = await res.json()
        if (data?.nome) {
          setForm({
            nome: data.nome || '',
            logo: data.logo || '',
            endereco: data.endereco || '',
            telefone: data.telefone || '',
            email: data.email || '',
            website: data.website || '',
            tempo_padrao: data.tempo_padrao || 60,
          })
        }
        if (data?.horarios) setHorarios(data.horarios)
        if (data?.dias_fechados) setDiasFechados(data.dias_fechados)
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  const update = (k: string, v: any) => setForm((f) => ({ ...f, [k]: v }))

  const save = async () => {
    setSaving(true)
    setMessage('')
    try {
      const res = await fetch('/api/settings/salon', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, horarios, dias_fechados: diasFechados }),
      })
      const ok = res.ok
      setMessage(ok ? 'Configurações salvas!' : 'Erro ao salvar')
    } catch (e) {
      setMessage('Erro ao salvar')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div>Carregando...</div>

  return (
    <Card>
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Informações do Salão</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Input label="Nome do salão" value={form.nome} onChange={(e) => update('nome', e.target.value)} />
          <Input label="Logo/Foto (URL)" value={form.logo} onChange={(e) => update('logo', e.target.value)} />
          <Input label="Endereço" value={form.endereco} onChange={(e) => update('endereco', e.target.value)} />
          <Input label="Telefone (+55)" value={form.telefone} onChange={(e) => update('telefone', e.target.value)} />
          <Input label="Email de contato" value={form.email} onChange={(e) => update('email', e.target.value)} />
          <Input label="Website (opcional)" value={form.website} onChange={(e) => update('website', e.target.value)} />
          <div>
            <label className="mb-1 block text-sm font-medium">Tempo padrão de agendamento</label>
            <select
              className="w-full rounded border px-3 py-2"
              value={form.tempo_padrao}
              onChange={(e) => update('tempo_padrao', Number(e.target.value))}
            >
              <option value={30}>30 min</option>
              <option value={60}>60 min</option>
              <option value={90}>90 min</option>
            </select>
          </div>
        </div>

        <div>
          <h3 className="mb-2 text-lg font-medium">Horário de funcionamento</h3>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {Object.entries(horarios).map(([dia, h]) => (
              <div key={dia} className="rounded border p-3">
                <div className="mb-1 text-sm font-semibold">{dia}</div>
                <div className="flex gap-2">
                  <input
                    type="time"
                    className="flex-1 rounded border px-2 py-1"
                    value={h.abre}
                    disabled={h.fechado}
                    onChange={(e) => setHorarios((cur) => ({ ...cur, [dia]: { ...h, abre: e.target.value } }))}
                  />
                  <input
                    type="time"
                    className="flex-1 rounded border px-2 py-1"
                    value={h.fecha}
                    disabled={h.fechado}
                    onChange={(e) => setHorarios((cur) => ({ ...cur, [dia]: { ...h, fecha: e.target.value } }))}
                  />
                </div>
                <label className="mt-2 flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={!!h.fechado}
                    onChange={(e) => setHorarios((cur) => ({ ...cur, [dia]: { ...h, fechado: e.target.checked } }))}
                  />
                  Domingo: Fechado
                </label>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-2 text-lg font-medium">Dias fechados</h3>
          <div className="flex flex-wrap gap-2">
            {diasFechados.map((d) => (
              <span key={d} className="rounded bg-gray-200 px-2 py-1 text-sm">
                {d}
              </span>
            ))}
          </div>
          <div className="mt-2 flex gap-2">
            <input
              type="date"
              className="rounded border px-2 py-1"
              onChange={(e) => {
                const v = e.target.value
                if (v && !diasFechados.includes(v)) setDiasFechados((arr) => [...arr, v])
              }}
            />
            <Button variant="secondary" onClick={() => setDiasFechados([])}>Limpar</Button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button onClick={save} disabled={saving}>{saving ? 'Salvando...' : 'Salvar'}</Button>
          {message && <span className="text-sm text-gray-600">{message}</span>}
        </div>
      </div>
    </Card>
  )
}