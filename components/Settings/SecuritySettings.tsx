"use client"
import { useEffect, useState } from 'react'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'

type Session = { id: number; device: string; location: string; login_at: string; status: string }
type Log = { date: string; time: string; ip: string; action: string; result: string }

export default function SecuritySettings() {
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [pwdMessage, setPwdMessage] = useState('')

  const [twoFAEnabled, setTwoFAEnabled] = useState(false)
  const [backupCodes, setBackupCodes] = useState<string[]>([])
  const [qrCode, setQrCode] = useState('')

  const [sessions, setSessions] = useState<Session[]>([])
  const [logs, setLogs] = useState<Log[]>([])
  const [period, setPeriod] = useState('30d')

  const loadSessions = async () => {
    const res = await fetch('/api/settings/sessions')
    const data = await res.json()
    setSessions(data.sessions || [])
  }
  const loadLogs = async () => {
    const res = await fetch(`/api/settings/access-log?period=${period}`)
    const data = await res.json()
    setLogs(data.logs || [])
  }
  useEffect(() => { loadSessions() }, [])
  useEffect(() => { loadLogs() }, [period])

  const changePassword = async () => {
    if (newPassword !== confirmPassword) { setPwdMessage('Senhas não conferem'); return }
    const res = await fetch('/api/settings/password', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ old_password: oldPassword, new_password: newPassword })
    })
    setPwdMessage(res.ok ? 'Senha alterada!' : 'Erro ao alterar senha')
  }

  const toggle2FA = async () => {
    if (!twoFAEnabled) {
      const res = await fetch('/api/settings/2fa/enable', { method: 'POST' })
      const data = await res.json()
      setQrCode(data.qr_code || '')
      setBackupCodes(data.backup_codes || [])
      setTwoFAEnabled(true)
    } else {
      await fetch('/api/settings/2fa/enable', { method: 'DELETE' })
      setTwoFAEnabled(false)
      setQrCode('')
      setBackupCodes([])
    }
  }

  const endSession = async (id: number) => {
    const res = await fetch('/api/settings/sessions', {
      method: 'DELETE', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    })
    if (res.ok) loadSessions()
  }

  return (
    <Card>
      <div className="space-y-6">
        <h2 className="text-xl font-semibold">Segurança</h2>

        <div className="space-y-3">
          <h3 className="text-lg font-medium">Alterar Senha</h3>
          <Input label="Senha atual" type="password" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} />
          <Input label="Nova senha" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
          <Input label="Confirmar nova senha" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
          <Button onClick={changePassword}>Salvar</Button>
          {pwdMessage && <div className="text-sm text-gray-700">{pwdMessage}</div>}
        </div>

        <div className="space-y-3">
          <h3 className="text-lg font-medium">Autenticação de Dois Fatores (2FA)</h3>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={twoFAEnabled} onChange={toggle2FA} />
            Ativar/desativar
          </label>
          {twoFAEnabled && (
            <div className="space-y-2 text-sm">
              <div>Confirme com código SMS enviado para +55XXXXXXXX (stub)</div>
              {qrCode && <div className="break-all">QR: {qrCode}</div>}
              {!!backupCodes.length && (
                <div>
                  <div className="mb-1">Códigos de backup:</div>
                  <div className="flex flex-wrap gap-2">{backupCodes.map((c) => (
                    <span key={c} className="rounded bg-gray-200 px-2 py-1">{c}</span>
                  ))}</div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="space-y-3">
          <h3 className="text-lg font-medium">Sessões Ativas</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left">
                  <th className="px-3 py-2">Data de login</th>
                  <th className="px-3 py-2">Dispositivo</th>
                  <th className="px-3 py-2">Localização</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2">Ações</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((s) => (
                  <tr key={s.id} className="border-t">
                    <td className="px-3 py-2">{s.login_at}</td>
                    <td className="px-3 py-2">{s.device}</td>
                    <td className="px-3 py-2">{s.location}</td>
                    <td className="px-3 py-2">{s.status}</td>
                    <td className="px-3 py-2"><Button variant="secondary" onClick={() => endSession(s.id)}>Sair desta sessão</Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-lg font-medium">Log de Acessos</h3>
          <div className="mb-2">
            <label className="mr-2 text-sm">Período</label>
            <select className="rounded border px-2 py-1 text-sm" value={period} onChange={(e) => setPeriod(e.target.value)}>
              <option value="7d">7 dias</option>
              <option value="30d">30 dias</option>
              <option value="90d">90 dias</option>
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left">
                  <th className="px-3 py-2">Data</th>
                  <th className="px-3 py-2">Hora</th>
                  <th className="px-3 py-2">IP</th>
                  <th className="px-3 py-2">Ação</th>
                  <th className="px-3 py-2">Resultado</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((l, idx) => (
                  <tr key={idx} className="border-t">
                    <td className="px-3 py-2">{l.date}</td>
                    <td className="px-3 py-2">{l.time}</td>
                    <td className="px-3 py-2">{l.ip}</td>
                    <td className="px-3 py-2">{l.action}</td>
                    <td className="px-3 py-2">{l.result}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Card>
  )
}