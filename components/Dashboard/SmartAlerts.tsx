"use client"
import React from 'react'

type Alert = { text: string; action?: { label: string; href?: string } }

export default function SmartAlerts({ alerts }: { alerts: Alert[] }) {
  const items = alerts?.length ? alerts : [
    { text: '2 clientes precisam de lembrete nos próximos 30min', action: { label: 'Enviar Agora' } },
    { text: '1 cliente faltou 3x seguidas - risco alto', action: { label: 'Ver Perfil', href: '/clientes' } },
    { text: '5 clientes faltam para completar semana', action: { label: 'Ver Fila de Espera', href: '/agenda' } }
  ]

  return (
    <div className="border rounded-lg p-4 shadow-sm">
      <h3 className="font-semibold mb-2">Ações Recomendadas</h3>
      <ul className="space-y-2">
        {items.map((a, i) => (
          <li key={i} className="flex items-center justify-between">
            <span className="text-slate-700">{a.text}</span>
            {a.action && (
              a.action.href ? (
                <a href={a.action.href} className="px-3 py-1 text-sm rounded bg-indigo-600 text-white hover:bg-indigo-700">{a.action.label}</a>
              ) : (
                <button className="px-3 py-1 text-sm rounded bg-indigo-600 text-white hover:bg-indigo-700">{a.action.label}</button>
              )
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}