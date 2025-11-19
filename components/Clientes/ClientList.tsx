"use client"
import { useEffect, useMemo, useState } from 'react'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Modal from '@/components/ui/Modal'
import ClientProfile from './ClientProfile'

type ClientRow = {
  id: string
  nome: string
  telefone: string
  email: string | null
  total_gasto: string
  ultima_visita: string | null
  next_agendamento: string | null
  tipo_servico: string | null
  status: 'Regular' | 'Em Risco' | 'VIP'
}

export default function ClientList() {
  const [items, setItems] = useState<ClientRow[]>([])
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [filter, setFilter] = useState<'all' | 'regular' | 'em_risco' | 'vip'>('all')
  const [favService, setFavService] = useState('')
  const [period, setPeriod] = useState<'7d' | '30d' | '90d' | 'month' | ''>('')
  const [q, setQ] = useState('')
  const [openProfileId, setOpenProfileId] = useState<string | null>(null)

  const pageSize = 20

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    const params = new URLSearchParams()
    params.set('page', String(page))
    if (filter !== 'all') params.set('filter', filter)
    if (favService) params.set('service', favService)
    if (period && period !== '') params.set('period', period)
    if (q) params.set('q', q)
    fetch(`/api/clients?${params.toString()}`, { signal: controller.signal })
      .then(r => r.json())
      .then(d => {
        setItems(d.items || [])
        setTotal(d.total || 0)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
    return () => controller.abort()
  }, [page, filter, favService, period, q])

  const totalPages = useMemo(() => Math.max(1, Math.ceil(total / pageSize)), [total])

  const handleSendMessage = async (id: string) => {
    await fetch(`/api/clients/${id}/send-message`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tipo: 'confirmacao', variables: {} })
    })
    alert('Mensagem enviada (simulada em desenvolvimento).')
  }

  const handleImportCSV = async (file: File) => {
    const text = await file.text()
    const res = await fetch('/api/clients/import', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: text })
    const data = await res.json()
    if (!res.ok) {
      alert(`Erro ao importar: ${data.error || 'desconhecido'}`)
      return
    }
    alert(`Importados ${data.imported} clientes`)
    setPage(1)
  }

  return (
    <Card>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <select className="rounded border px-2 py-1" value={filter} onChange={(e) => setFilter(e.target.value as any)}>
          <option value="all">Todos</option>
          <option value="regular">Regular</option>
          <option value="em_risco">Em Risco</option>
          <option value="vip">VIP</option>
        </select>
        <Input placeholder="Serviço favorito" value={favService} onChange={(e) => setFavService(e.target.value)} />
        <select className="rounded border px-2 py-1" value={period} onChange={(e) => setPeriod(e.target.value as any)}>
          <option value="">Sem período</option>
          <option value="7d">Últimos 7 dias</option>
          <option value="30d">Últimos 30 dias</option>
          <option value="90d">Últimos 90 dias</option>
        </select>
        <Input placeholder="Buscar por nome/telefone" value={q} onChange={(e) => setQ(e.target.value)} />
        <label className="ml-auto inline-flex items-center gap-2">
          <span className="text-sm text-gray-600">Importar CSV</span>
          <input type="file" accept=".csv" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleImportCSV(f) }} />
        </label>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead>
            <tr className="bg-gray-50">
              <th className="px-3 py-2 text-left text-sm font-semibold text-gray-700">Nome</th>
              <th className="px-3 py-2 text-left text-sm font-semibold text-gray-700">Telefone</th>
              <th className="px-3 py-2 text-left text-sm font-semibold text-gray-700">Email</th>
              <th className="px-3 py-2 text-left text-sm font-semibold text-gray-700">Total gasto</th>
              <th className="px-3 py-2 text-left text-sm font-semibold text-gray-700">Última visita</th>
              <th className="px-3 py-2 text-left text-sm font-semibold text-gray-700">Próximo agendamento</th>
              <th className="px-3 py-2 text-left text-sm font-semibold text-gray-700">Status</th>
              <th className="px-3 py-2 text-left text-sm font-semibold text-gray-700">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loading && (
              <tr><td colSpan={8} className="px-3 py-4 text-center text-gray-500">Carregando...</td></tr>
            )}
            {!loading && items.length === 0 && (
              <tr><td colSpan={8} className="px-3 py-4 text-center text-gray-500">Nenhum cliente encontrado</td></tr>
            )}
            {items.map((c) => (
              <tr key={c.id} className="hover:bg-gray-50">
                <td className="px-3 py-2">{c.nome}</td>
                <td className="px-3 py-2">
                  <a className="text-brand" href={`https://wa.me/${c.telefone.replace(/\D/g,'')}`} target="_blank">{c.telefone}</a>
                </td>
                <td className="px-3 py-2">{c.email || '-'}</td>
                <td className="px-3 py-2">R$ {Number(c.total_gasto || 0).toFixed(2)}</td>
                <td className="px-3 py-2">{c.ultima_visita ? new Date(c.ultima_visita).toLocaleDateString() : '-'}</td>
                <td className="px-3 py-2">{c.next_agendamento ? new Date(c.next_agendamento).toLocaleString() : '-'}</td>
                <td className="px-3 py-2">
                  <span className={
                    c.status === 'VIP' ? 'rounded bg-yellow-100 px-2 py-1 text-yellow-700' :
                    c.status === 'Em Risco' ? 'rounded bg-red-100 px-2 py-1 text-red-700' :
                    'rounded bg-green-100 px-2 py-1 text-green-700'
                  }>{c.status}</span>
                </td>
                <td className="px-3 py-2">
                  <div className="flex gap-2">
                    <Button variant="secondary" onClick={() => setOpenProfileId(c.id)}>Ver perfil</Button>
                    <Button variant="secondary" onClick={() => setOpenProfileId(c.id)}>Editar</Button>
                    <Button onClick={() => handleSendMessage(c.id)}>Mensagem</Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="text-sm text-gray-600">Página {page} de {totalPages}</div>
        <div className="flex gap-2">
          <Button variant="secondary" disabled={page<=1} onClick={() => setPage((p) => Math.max(1, p-1))}>Anterior</Button>
          <Button disabled={page>=totalPages} onClick={() => setPage((p) => Math.min(totalPages, p+1))}>Próxima</Button>
        </div>
      </div>

      <Modal isOpen={!!openProfileId} onClose={() => setOpenProfileId(null)}>
        {openProfileId && <ClientProfile clientId={openProfileId} onClose={() => setOpenProfileId(null)} />}
      </Modal>
    </Card>
  )
}