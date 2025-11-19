"use client"
import { useEffect, useState } from 'react'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'

type Invoice = { id: string; date: string; amount: number; status: string }

export default function PlanManagement() {
  const [plan, setPlan] = useState<'starter' | 'pro' | 'enterprise'>('pro')
  const [status, setStatus] = useState('active')
  const [renewalDate, setRenewalDate] = useState<string | null>(null)
  const [paymentMethod, setPaymentMethod] = useState('Cartão Crédito ****1234')
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [cardMask, setCardMask] = useState('')

  const load = async () => {
    const res = await fetch('/api/settings/plan')
    const data = await res.json()
    setPlan(data.plan)
    setStatus(data.status)
    setRenewalDate(data.renewal_date)
    setPaymentMethod(data.payment_method)
    setInvoices(data.invoices || [])
  }
  useEffect(() => { load() }, [])

  const changePlan = async (next: 'starter' | 'pro' | 'enterprise') => {
    const res = await fetch('/api/settings/plan', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ plan_id: next })
    })
    if (res.ok) load()
  }

  const savePaymentMethod = async () => {
    const res = await fetch('/api/settings/plan', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ payment_method_mask: cardMask })
    })
    if (res.ok) { setShowPaymentModal(false); load() }
  }

  const cancelSubscription = async () => {
    if (!confirm('Tem certeza que deseja cancelar?')) return
    // Stub: apenas altera status
    await changePlan('starter')
  }

  return (
    <Card>
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Plano e Pagamento</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <div className="text-sm">Plano atual: <b>{plan === 'enterprise' ? 'Enterprise' : plan === 'pro' ? 'Pro' : 'Starter'}</b></div>
            <div className="text-sm">Status: {status}</div>
            <div className="text-sm">Próximo pagamento: {renewalDate || '—'}</div>
            <div className="text-sm">Método de pagamento: {paymentMethod}</div>
          </div>
          <div className="space-y-2">
            {plan !== 'enterprise' && <Button onClick={() => changePlan('enterprise')}>Upgrade para Enterprise</Button>}
            {plan !== 'starter' && <Button variant="secondary" onClick={() => changePlan('starter')}>Downgrade</Button>}
            <Button variant="outline" onClick={() => setShowPaymentModal(true)}>Alterar Método de Pagamento</Button>
            <Button variant="secondary" onClick={cancelSubscription}>Cancelar Assinatura</Button>
          </div>
        </div>

        <div>
          <h3 className="mb-2 text-lg font-medium">Histórico de Faturas</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left">
                  <th className="px-3 py-2">Data</th>
                  <th className="px-3 py-2">Valor</th>
                  <th className="px-3 py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((i) => (
                  <tr key={i.id} className="border-t">
                    <td className="px-3 py-2">{i.date}</td>
                    <td className="px-3 py-2">R$ {(i.amount / 100).toFixed(2)}</td>
                    <td className="px-3 py-2">{i.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {showPaymentModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
            <div className="w-full max-w-md rounded bg-white p-6 shadow">
              <h3 className="mb-4 text-lg font-semibold">Alterar Método de Pagamento</h3>
              <Input label="Cartão (máscara)" placeholder="Cartão Crédito ****1234" value={cardMask} onChange={(e) => setCardMask(e.target.value)} />
              <div className="mt-3 flex gap-2">
                <Button onClick={savePaymentMethod}>Salvar</Button>
                <Button variant="secondary" onClick={() => setShowPaymentModal(false)}>Cancelar</Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Card>
  )
}