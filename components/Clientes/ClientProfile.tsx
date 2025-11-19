"use client"
import { useEffect, useMemo, useState } from 'react'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import Input from '@/components/ui/Input'

type Appointment = {
  id: string
  data_hora: string
  servico: string
  valor: string
  status: string
}

export default function ClientProfile({ clientId, onClose }: { clientId: string; onClose: () => void }) {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<any>(null)
  const [notes, setNotes] = useState('')
  const [savingNotes, setSavingNotes] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    fetch(`/api/clients/${clientId}`, { signal: controller.signal })
      .then(r => r.json())
      .then(d => { setData(d); setNotes(d.notes || '') })
      .catch(() => {})
      .finally(() => setLoading(false))
    return () => controller.abort()
  }, [clientId])

  const stats = useMemo(() => {
    if (!data?.profile) return null
    const p = data.profile
    const ticketMedio = Number(p.total_gasto || 0) / Math.max(1, Number(p.agendamentos_completados || 0))
    return {
      totalAgendamentos: p.total_agendamentos,
      completados: p.agendamentos_completados,
      noShows: p.agendamentos_faltou,
      totalGasto: Number(p.total_gasto || 0),
      ticketMedio
    }
  }, [data])

  useEffect(() => {
    const id = setTimeout(async () => {
      if (data?.profile) {
        setSavingNotes(true)
        await fetch(`/api/clients/${clientId}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ notes }) })
        setSavingNotes(false)
      }
    }, 600)
    return () => clearTimeout(id)
  }, [notes])

  const markVIP = async () => {
    await fetch(`/api/clients/${clientId}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ vip: true, status: 'vip' }) })
    alert('Marcado como VIP')
  }

  const sendWhatsApp = async () => {
    await fetch(`/api/clients/${clientId}/send-message`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tipo: 'manual', template: 'Oi [Cliente], podemos agendar sua próxima visita?', variables: { Cliente: data?.profile?.nome } }) })
    alert('WhatsApp enviado')
  }

  const softDelete = async () => {
    if (!confirm('Deseja realmente deletar este cliente? (soft delete)')) return
    const res = await fetch(`/api/clients/${clientId}`, { method: 'DELETE' })
    if (res.ok) { alert('Cliente removido (soft delete)'); onClose() }
    else alert('Falha ao remover')
  }

  const scheduleNow = () => {
    alert('Ação de agendar agora — integrar com fluxo de agenda.')
  }

  if (loading || !data) return <div className="p-4">Carregando perfil...</div>

  const p = data.profile
  const appts: Appointment[] = data.appointments || []

  return (
    <div className="w-[900px] max-w-full">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-xl font-semibold">Perfil do Cliente</h2>
        <Button variant="secondary" onClick={onClose}>Fechar</Button>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <div className="space-y-2">
            <div className="text-sm text-gray-600">Nome</div>
            <Input value={p.nome} onChange={() => {}} disabled />
            <div className="text-sm text-gray-600">Telefone</div>
            <Input value={p.telefone} onChange={() => {}} disabled />
            <div className="text-sm text-gray-600">Email</div>
            <Input value={p.email || ''} onChange={() => {}} disabled />
            <div className="text-sm text-gray-600">Data primeira visita</div>
            <div>{p.data_primeira_visita ? new Date(p.data_primeira_visita).toLocaleDateString() : '-'}</div>
            <div className="text-sm text-gray-600">Status</div>
            <div>{p.status_override ? p.status_override.toUpperCase() : 'Automático'}</div>
          </div>
        </Card>
        <Card>
          <div className="space-y-2">
            <div>Total de agendamentos: {stats?.totalAgendamentos}</div>
            <div>Agendamentos completados: {stats?.completados}</div>
            <div>No-shows: {stats?.noShows}</div>
            <div>Total gasto: R$ {stats ? stats.totalGasto.toFixed(2) : '0.00'}</div>
            <div>Ticket médio: R$ {stats ? stats.ticketMedio.toFixed(2) : '0.00'}</div>
            <div className="text-sm text-gray-600">VIP: {p.vip ? 'Sim' : 'Não'}</div>
          </div>
        </Card>
      </div>
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <div className="mb-2 text-sm font-semibold">Últimos 10 agendamentos</div>
          <ul className="space-y-2">
            {appts.map(a => (
              <li key={a.id} className="flex justify-between text-sm">
                <span>{new Date(a.data_hora).toLocaleString()} — {a.servico}</span>
                <span>R$ {Number(a.valor).toFixed(2)} — {a.status}</span>
              </li>
            ))}
            {appts.length === 0 && <li className="text-sm text-gray-500">Sem histórico</li>}
          </ul>
          <div className="mt-3 text-xs text-gray-500">Timeline: {p.data_primeira_visita ? `${new Date().getFullYear() - new Date(p.data_primeira_visita).getFullYear()} anos como cliente` : '—'}</div>
        </Card>
        <Card>
          <div className="mb-2 text-sm font-semibold">Notas internas</div>
          <textarea className="h-40 w-full rounded border p-2" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Ex: Alergia a certos produtos" />
          <div className="mt-2 text-xs text-gray-500">{savingNotes ? 'Salvando...' : 'Salvo automaticamente'}</div>
        </Card>
      </div>
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <div className="mb-2 text-sm font-semibold">Serviços favoritos (placeholder)</div>
          <div className="text-sm text-gray-500">Será preenchido com análise de agendamentos.</div>
        </Card>
        <Card>
          <div className="mb-2 text-sm font-semibold">Ações rápidas</div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={sendWhatsApp}>Enviar WhatsApp</Button>
            <Button onClick={scheduleNow} variant="secondary">Agendar Agora</Button>
            <Button onClick={markVIP} variant="secondary">Marcar como VIP</Button>
            <Button onClick={softDelete} variant="danger">Deletar</Button>
            <Button variant="secondary" disabled>Ver Contrato</Button>
          </div>
        </Card>
      </div>
    </div>
  )
}