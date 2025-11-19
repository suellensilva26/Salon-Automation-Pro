"use client"
import { useEffect, useState } from 'react'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'

type Staff = { id: string; nome: string; email: string; role: string; active: boolean }

export default function TeamManagement() {
  const [staff, setStaff] = useState<Staff[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('employee')
  const [message, setMessage] = useState('')

  const load = async () => {
    const res = await fetch('/api/settings/team')
    const data = await res.json()
    setStaff(data.staff || [])
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  const invite = async () => {
    const res = await fetch('/api/settings/team', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, role })
    })
    const ok = res.ok
    setMessage(ok ? 'Convite enviado!' : 'Erro ao convidar')
    if (ok) { setShowModal(false); setName(''); setEmail(''); setRole('employee'); load() }
  }

  const update = async (id: string, next: Partial<Staff>) => {
    const res = await fetch('/api/settings/team', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, role: next.role, active: next.active })
    })
    if (res.ok) load()
  }

  const remove = async (id: string) => {
    if (!confirm('Remover esta funcionária?')) return
    const res = await fetch('/api/settings/team', {
      method: 'DELETE', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    })
    if (res.ok) load()
  }

  return (
    <Card>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Equipe</h2>
          <Button onClick={() => setShowModal(true)}>Adicionar Funcionária</Button>
        </div>
        {loading ? (
          <div>Carregando...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left">
                  <th className="px-3 py-2">Nome</th>
                  <th className="px-3 py-2">Email</th>
                  <th className="px-3 py-2">Cargo</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2">Ações</th>
                </tr>
              </thead>
              <tbody>
                {staff.map((s) => (
                  <tr key={s.id} className="border-t">
                    <td className="px-3 py-2">{s.nome}</td>
                    <td className="px-3 py-2">{s.email}</td>
                    <td className="px-3 py-2">
                      <select value={s.role} onChange={(e) => update(s.id, { role: e.target.value })} className="rounded border px-2 py-1">
                        <option value="admin">admin</option>
                        <option value="receptionist">receptionist</option>
                        <option value="employee">employee</option>
                      </select>
                    </td>
                    <td className="px-3 py-2">{s.active ? 'ativo' : 'inativo'}</td>
                    <td className="px-3 py-2">
                      <div className="flex gap-2">
                        <Button variant="outline" onClick={() => update(s.id, { active: !s.active })}>{s.active ? 'Desativar' : 'Ativar'}</Button>
                        <Button variant="secondary" onClick={() => remove(s.id)}>Remover</Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
            <div className="w-full max-w-md rounded bg-white p-6 shadow">
              <h3 className="mb-4 text-lg font-semibold">Enviar Convite</h3>
              <div className="space-y-3">
                <Input label="Nome" value={name} onChange={(e) => setName(e.target.value)} />
                <Input label="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
                <div>
                  <label className="mb-1 block text-sm font-medium">Cargo</label>
                  <select className="w-full rounded border px-3 py-2" value={role} onChange={(e) => setRole(e.target.value)}>
                    <option value="admin">admin</option>
                    <option value="receptionist">receptionist</option>
                    <option value="employee">employee</option>
                  </select>
                </div>
                <div className="flex items-center gap-2">
                  <Button onClick={invite}>Enviar Convite</Button>
                  <Button variant="secondary" onClick={() => setShowModal(false)}>Cancelar</Button>
                </div>
                {message && <div className="text-sm text-gray-700">{message}</div>}
              </div>
            </div>
          </div>
        )}
      </div>
    </Card>
  )
}