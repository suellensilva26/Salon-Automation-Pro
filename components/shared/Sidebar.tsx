import Link from 'next/link'
import { clsx } from 'clsx'

const items = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/agenda', label: 'Agenda' },
  { href: '/clientes', label: 'Clientes' },
  { href: '/relatorios', label: 'Relatórios' },
  { href: '/settings', label: 'Configurações' },
]

export default function Sidebar({ active }: { active?: string }) {
  return (
    <aside className="w-64 border-r border-gray-200 bg-white">
      <div className="p-4">
        <nav className="space-y-1">
          {items.map((i) => (
            <Link key={i.href} href={i.href} className={clsx('block rounded-md px-3 py-2 text-sm', active === i.href ? 'bg-gray-100 font-medium' : 'hover:bg-gray-50')}>
              {i.label}
            </Link>
          ))}
        </nav>
      </div>
    </aside>
  )
}